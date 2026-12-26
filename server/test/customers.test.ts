import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadConfig } from '../src/config.ts';
import { anOrder, readJson, SITE_ORIGIN, startServer } from './support.ts';

test('needs a signed-in customer to order', async (t) => {
  const { placeOrder, db } = await startServer(t);

  assert.equal((await placeOrder(anOrder(), {})).status, 401);
  assert.equal((await placeOrder(anOrder(), { Authorization: 'Bearer made-up' })).status, 401);
  assert.deepEqual((await db.query('select id from orders')).rows, []);
});

test('keeps the verified address with the order, not one from the browser', async (t) => {
  const { placeOrder, db } = await startServer(t);
  const order = anOrder();
  await placeOrder({ ...order, customer: { ...order.customer, email: 'someone@else.example' } });
  const { rows } = await db.query('select email from orders');
  assert.deepEqual(rows, [{ email: 'asha@gmail.example' }]);
});

test('shows customers their own orders, newest first', async (t) => {
  const { request, placeOrder, signInCustomer } = await startServer(t);
  const asha = await signInCustomer('asha');
  const bina = await signInCustomer('bina');
  const place = async (headers: Record<string, string>) =>
    (await readJson(await placeOrder(anOrder(), headers))).reference;
  const first = await place(asha);
  await place(bina);
  const second = await place(asha);

  const response = await request('GET', '/api/account', undefined, asha);
  const account = await readJson(response);

  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual([account.email, account.name], ['asha@gmail.example', 'asha']);
  assert.deepEqual(
    account.orders.map(({ reference }: { reference: string }) => reference),
    [second, first],
  );
  assert.equal(account.orders[0].items.length, 2);
  assert.equal(account.orders[0].points, 3804);
  assert.ok(!('hasAccount' in account.orders[0]));
});

test('does not hand an order to another customer who sends the same key', async (t) => {
  const { placeOrder, signInCustomer } = await startServer(t);
  const order = anOrder();
  const { reference } = await readJson(await placeOrder(order));
  const response = await placeOrder(order, await signInCustomer('bina'));
  assert.ok(response.status >= 400);
  assert.ok(!(await response.text()).includes(reference));
});

test('recognises a returning customer whose address has changed', async (t) => {
  const { signInCustomer, db, request } = await startServer(t);
  const headers = await signInCustomer('asha');
  await db.query("update customers set email = 'old@gmail.example'");
  await signInCustomer('asha');
  const { rows } = await db.query('select email from customers');
  assert.deepEqual(rows, [{ email: 'asha@gmail.example' }]);
  assert.equal((await request('GET', '/api/account', undefined, headers)).status, 200);
});

test('ends a session on signing out, and after it expires', async (t) => {
  const { request, signInCustomer, db } = await startServer(t);
  const status = async (headers: Record<string, string>) =>
    (await request('GET', '/api/account', undefined, headers)).status;
  const headers = await signInCustomer();

  assert.equal(await status(headers), 200);
  assert.equal((await request('POST', '/api/account/sign-out', undefined, headers)).status, 204);
  assert.equal(await status(headers), 401);

  const later = await signInCustomer();
  await db.query("update customer_sessions set expires_at = now() - interval '1 second'");
  assert.equal(await status(later), 401);
});

test('keeps customers and staff apart', async (t) => {
  const { request, signIn, signInCustomer } = await startServer(t);
  const customer = await signInCustomer();
  const staff = await signIn('admin');
  assert.equal((await request('GET', '/api/staff/orders', undefined, customer)).status, 401);
  assert.equal((await request('GET', '/api/account', undefined, staff)).status, 401);
});

test('stores no usable session token', async (t) => {
  const { signInCustomer, db } = await startServer(t);
  const { Authorization } = await signInCustomer();
  const { rows } = await db.query<{ token_hash: string }>('select token_hash from customer_sessions');
  assert.notEqual(rows[0]!.token_hash, Authorization.slice('Bearer '.length));
});

test('lets the website send its session, and tells it the Google client', async (t) => {
  const { url, request } = await startServer(t);
  const preflight = await fetch(`${url}/api/account`, {
    method: 'OPTIONS',
    headers: {
      Origin: SITE_ORIGIN,
      'Access-Control-Request-Method': 'GET',
      'Access-Control-Request-Headers': 'authorization',
    },
  });
  assert.equal(preflight.headers.get('access-control-allow-origin'), SITE_ORIGIN);
  assert.equal(preflight.headers.get('access-control-allow-headers'), 'authorization');
  assert.deepEqual(await readJson(await request('GET', '/api/account/google')), {
    clientId: 'test-client',
  });
});

test('refuses to start in production without a Google client', () => {
  const env = { NODE_ENV: 'production', DATABASE_URL: 'postgres://db.example/shop' };
  assert.throws(() => loadConfig(env), /GOOGLE_CLIENT_ID is required/);
});
