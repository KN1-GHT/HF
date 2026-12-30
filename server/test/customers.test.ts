import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { loadConfig } from '../src/config.ts';
import { refreshCustomerSession } from '../src/customers/sessions.ts';
import { connectEmbedded } from '../src/db.ts';
import { hashToken } from '../src/session-tokens.ts';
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

/** Signs Asha in, with shorthands for what her device does next. */
async function startWithDevice(t: TestContext, remember?: boolean) {
  const server = await startServer(t);
  const { request, db } = server;
  const send = (path: string, body: unknown) => request('POST', `/api/account${path}`, body);
  const signedIn = await readJson(await send('/sign-in', { credential: 'google:asha', remember }));
  return {
    ...server,
    signedIn,
    refresh: (refreshToken: string) => send('/refresh', { refreshToken }),
    signOut: (refreshToken: string) => send('/sign-out', { refreshToken }),
    status: async (token: string) =>
      (await request('GET', '/api/account', undefined, { Authorization: `Bearer ${token}` })).status,
    daysLeft: async () => {
      const { rows } = await db.query<{ days: number }>(
        'select extract(epoch from expires_at - now())::float / 86400 as days from customer_sessions',
      );
      return Math.round(rows[0]!.days);
    },
  };
}

test('remembers a device for 30 days from its last visit, and others for one', async (t) => {
  const { signedIn, refresh, daysLeft, db } = await startWithDevice(t, true);
  assert.equal(await daysLeft(), 30);
  await db.query("update customer_sessions set expires_at = now() + interval '2 days'");
  assert.equal((await refresh(signedIn.refreshToken)).status, 200);
  assert.equal(await daysLeft(), 30);

  const other = await startWithDevice(t);
  assert.equal(await other.daysLeft(), 1);
  await other.refresh(other.signedIn.refreshToken);
  assert.equal(await other.daysLeft(), 1);
});

test('swaps a refresh token for new access once the old access runs out', async (t) => {
  const { signedIn, refresh, status, db } = await startWithDevice(t, true);
  await db.query("update customer_tokens set expires_at = now() - interval '1 second' where kind = 'access'");
  assert.equal(await status(signedIn.token), 401);

  const next = await readJson(await refresh(signedIn.refreshToken));
  assert.equal(await status(next.token), 200);
  assert.equal(await status(next.refreshToken), 401, 'a refresh token gives no access itself');
  assert.equal((await refresh(next.token)).status, 401, 'an access token cannot be swapped');
  assert.equal((await refresh('made-up')).status, 401);
});

test('forgives a lost answer, but ends the session when a used-up token returns', async (t) => {
  const { signedIn, refresh, status } = await startWithDevice(t, true);
  await refresh(signedIn.refreshToken); // The answer never arrived.
  const second = await readJson(await refresh(signedIn.refreshToken));
  const third = await readJson(await refresh(second.refreshToken));
  assert.equal(await status(third.token), 200);

  assert.equal((await refresh(signedIn.refreshToken)).status, 401);
  assert.equal(await status(third.token), 401);
  assert.equal((await refresh(third.refreshToken)).status, 401);
});

test('stops refreshing after the session expires or the customer signs out', async (t) => {
  const { signedIn, refresh, signOut, status, db } = await startWithDevice(t, true);
  assert.equal((await signOut(signedIn.refreshToken)).status, 204);
  assert.equal(await status(signedIn.token), 401);
  assert.equal((await refresh(signedIn.refreshToken)).status, 401);

  const later = await startWithDevice(t, true);
  await db.query("update customer_sessions set expires_at = now() - interval '1 second'");
  assert.equal((await later.refresh(later.signedIn.refreshToken)).status, 401);
});

test('keeps devices signed in that were before there were refresh tokens', async () => {
  const db = await connectEmbedded();
  try {
    const dir = join(import.meta.dirname, '../migrations');
    const files = (await readdir(dir)).sort();
    const run = async (names: string[]) => {
      for (const name of names) await db.exec(await readFile(join(dir, name), 'utf8'));
    };
    await run(files.filter((name) => name < '006'));
    await db.query("insert into customers (google_id, email, name) values ('a', 'a@b.example', 'Asha')");
    await db.query(
      "insert into customer_sessions values ($1, 1, now() + interval '9 days'), ('gone', 1, now() - interval '1 day')",
      [hashToken('old-token')],
    );
    await run(files.filter((name) => name >= '006'));

    const { rows } = await db.query('select kind from customer_tokens order by kind');
    assert.deepEqual(rows, [{ kind: 'access' }, { kind: 'refresh' }]);
    assert.ok((await refreshCustomerSession(db, 'old-token')).token);
  } finally {
    await db.close();
  }
});

test('signs a customer out of all their devices, and nobody else', async (t) => {
  const { request, signInCustomer } = await startServer(t);
  const status = async (headers: Record<string, string>) =>
    (await request('GET', '/api/account', undefined, headers)).status;
  const [phone, laptop, bina] = [
    await signInCustomer('asha'),
    await signInCustomer('asha'),
    await signInCustomer('bina'),
  ];
  const signOut = (headers = {}) =>
    request('POST', '/api/account/sign-out-everywhere', undefined, headers);

  assert.equal((await signOut()).status, 401);
  assert.equal((await signOut(phone)).status, 204);
  assert.deepEqual([await status(phone), await status(laptop), await status(bina)], [401, 401, 200]);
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
  const { rows } = await db.query<{ token_hash: string }>('select token_hash from customer_tokens');
  assert.equal(rows.length, 2);
  assert.ok(rows.every(({ token_hash }) => token_hash !== Authorization.slice('Bearer '.length)));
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
