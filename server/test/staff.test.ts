import assert from 'node:assert/strict';
import { test } from 'node:test';
import { anOrder, PASSWORD, readJson, startServer } from './support.ts';

test('hashes passwords with Argon2id and session tokens with SHA-256', async (t) => {
  const { db, signIn } = await startServer(t);
  const { Cookie } = await signIn('admin');

  const staff = await db.query<{ password_hash: string }>('select password_hash from staff');
  assert.match(staff.rows[0]!.password_hash, /^\$argon2id\$/);
  const sessions = await db.query<{ token_hash: string }>('select token_hash from sessions');
  assert.match(sessions.rows[0]!.token_hash, /^[0-9a-f]{64}$/);
  assert.ok(!Cookie.includes(sessions.rows[0]!.token_hash));
});

test('sets a locked-down cookie in production', async (t) => {
  const { request, signIn } = await startServer(t, { production: true });
  await signIn('admin');

  const response = await request('POST', '/api/staff/login', {
    email: 'admin@shop.example',
    password: PASSWORD,
  });

  const cookie = response.headers.getSetCookie()[0]!;
  assert.match(cookie, /^__Host-session=/);
  for (const attribute of ['HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/']) {
    assert.ok(cookie.includes(attribute), attribute);
  }
});

test('gives the same answer for a wrong password and an unknown account', async (t) => {
  const { request, signIn } = await startServer(t);
  await signIn('admin');
  const login = async (email: string) => {
    const response = await request('POST', '/api/staff/login', { email, password: 'wrong' });
    return [response.status, await response.text()];
  };

  const wrongPassword = await login('admin@shop.example');
  assert.equal(wrongPassword[0], 401);
  assert.deepEqual(await login('nobody@shop.example'), wrongPassword);
});

test('keeps strangers out of every staff route', async (t) => {
  const { request } = await startServer(t);
  const routes = [
    ['GET', '/api/staff/me'],
    ['GET', '/api/staff/orders'],
    ['PATCH', '/api/staff/orders/1'],
    ['GET', '/api/staff/orders/counts'],
    ['GET', '/api/staff/sales'],
    ['GET', '/api/staff/subscribers'],
    ['GET', '/api/staff/stock'],
    ['PUT', '/api/staff/stock'],
    ['PUT', '/api/staff/me/password'],
    ['GET', '/api/staff/accounts'],
    ['POST', '/api/staff/accounts'],
    ['PUT', '/api/staff/accounts/1/role'],
    ['PUT', '/api/staff/accounts/1/password'],
    ['DELETE', '/api/staff/accounts/1'],
  ] as const;

  for (const [method, path] of routes) {
    assert.equal((await request(method, path)).status, 401, path);
    assert.equal((await request(method, path, undefined, { Cookie: 'session=guess' })).status, 401, path);
  }
});

test('lets only admins see subscribers', async (t) => {
  const { request, signIn } = await startServer(t);
  await request('POST', '/api/newsletter', { email: 'asha@example.com' });
  const admin = await signIn('admin');
  const fulfilment = await signIn('fulfilment');

  const allowed = await request('GET', '/api/staff/subscribers', undefined, admin);
  assert.equal((await readJson(allowed)).subscribers[0].email, 'asha@example.com');
  assert.equal((await request('GET', '/api/staff/subscribers', undefined, fulfilment)).status, 403);
  assert.equal((await request('GET', '/api/staff/orders', undefined, fulfilment)).status, 200);
});

test('ends the session on sign out and when it expires', async (t) => {
  const { request, signIn, db } = await startServer(t);
  const me = (headers: Record<string, string>) => request('GET', '/api/staff/me', undefined, headers);

  const signedOut = await signIn('admin');
  assert.equal((await me(signedOut)).status, 200);
  await request('POST', '/api/staff/logout', undefined, signedOut);
  assert.equal((await me(signedOut)).status, 401);

  const expired = await signIn('fulfilment');
  await db.query("update sessions set expires_at = now() - interval '1 second'");
  assert.equal((await me(expired)).status, 401);
});

test('lists orders newest first, a page at a time', async (t) => {
  const { request, signIn } = await startServer(t);
  const staff = await signIn('fulfilment');
  const references: string[] = [];
  for (let count = 0; count < 27; count++) {
    references.unshift((await readJson(await request('POST', '/api/orders', anOrder()))).reference);
  }

  const page = async (query: string) =>
    readJson(await request('GET', `/api/staff/orders?${query}`, undefined, staff));
  const first = await page('');
  const second = await page(`before=${first.nextBefore}`);

  const listed = [...first.orders, ...second.orders].map((order) => order.reference);
  assert.deepEqual(listed, references);
  assert.equal(first.orders.length, 25);
  assert.equal(second.nextBefore, null);
  assert.deepEqual(first.orders[0].items[0], {
    perfumeName: 'HERETIC PARFUM Nosferatu',
    sizeLabel: '5 ml',
    atomizerLabel: 'Onyx',
    contents: null,
    unitPriceNpr: 5350,
    quantity: 1,
  });
});

test('finds orders by number, name or phone', async (t) => {
  const { request, signIn } = await startServer(t);
  const staff = await signIn('fulfilment');
  const place = async (name: string, phone: string) => {
    const order = anOrder();
    order.customer = { ...order.customer, name, phone };
    return (await readJson(await request('POST', '/api/orders', order))).reference as string;
  };
  const asha = await place('Asha Rai', '+977 980-1234567');
  const bikram = await place('Bikram 100% Thapa', '9812345678');
  const search = async (text: string) => {
    const query = new URLSearchParams({ search: text });
    const response = await request('GET', `/api/staff/orders?${query}`, undefined, staff);
    return (await readJson(response)).orders.map((order: { reference: string }) => order.reference);
  };

  assert.deepEqual(await search(asha.toLowerCase()), [asha]);
  assert.deepEqual(await search('asha'), [asha]);
  assert.deepEqual(await search('+977 9801234567'), [asha]);
  assert.deepEqual(await search('981 234'), [bikram]);
  assert.deepEqual(await search('100%'), [bikram]);
  assert.deepEqual(await search('_'), []);
  assert.deepEqual(await search(''), [bikram, asha]);
});

test('counts orders by status and adds up sales for admins', async (t) => {
  const { request, signIn, db } = await startServer(t);
  const admin = await signIn('admin');
  const fulfilment = await signIn('fulfilment');
  const get = (path: string, headers = admin) => request('GET', path, undefined, headers);
  const none = { orders: 0, totalNpr: 0 };
  assert.deepEqual(await readJson(await get('/api/staff/sales')), { today: none, week: none, month: none });

  for (let count = 0; count < 3; count++) await request('POST', '/api/orders', anOrder());
  await request('PATCH', '/api/staff/orders/1', { status: 'cancelled' }, admin);
  await db.query("update orders set created_at = now() - interval '40 days' where id = 2");

  assert.deepEqual(await readJson(await get('/api/staff/orders/counts', fulfilment)), {
    new: 2, confirmed: 0, dispatched: 0, delivered: 0, cancelled: 1,
  });
  const one = { orders: 1, totalNpr: 54350 };
  assert.deepEqual(await readJson(await get('/api/staff/sales')), { today: one, week: one, month: one });
  assert.equal((await get('/api/staff/sales', fulfilment)).status, 403);
});

test('moves an order between statuses', async (t) => {
  const { request, signIn } = await startServer(t);
  const staff = await signIn('fulfilment');
  await request('POST', '/api/orders', anOrder());
  const list = async (status: string) =>
    (await readJson(await request('GET', `/api/staff/orders?status=${status}`, undefined, staff))).orders;
  const [order] = await list('new');
  const update = (id: number, status: string) =>
    request('PATCH', `/api/staff/orders/${id}`, { status }, staff);

  assert.equal((await update(order.id, 'dispatched')).status, 204);
  assert.deepEqual(await list('new'), []);
  assert.equal((await list('dispatched'))[0].reference, order.reference);
  assert.equal((await update(order.id, 'lost')).status, 400);
  assert.equal((await update(999, 'delivered')).status, 404);
});
