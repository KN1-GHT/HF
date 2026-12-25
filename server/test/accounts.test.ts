import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { PASSWORD, readJson, startServer } from './support.ts';

const NEW_PASSWORD = 'a different long password';

/** An admin (account 1) and a fulfilment account (account 2), both signed in. */
async function startWithTeam(t: TestContext) {
  const server = await startServer(t);
  const admin = await server.signIn('admin');
  const fulfilment = await server.signIn('fulfilment');
  const as = (headers: Record<string, string>) => (method: string, path: string, body?: unknown) =>
    server.request(method, `/api/staff${path}`, body, headers);
  const login = async (email: string, password: string) =>
    (await server.request('POST', '/api/staff/login', { email, password })).status;
  return { ...server, login, asAdmin: as(admin), asFulfilment: as(fulfilment) };
}

test('lets an admin add an account that can then sign in', async (t) => {
  const { asAdmin, login } = await startWithTeam(t);
  const account = { email: 'Asha@Shop.example', password: NEW_PASSWORD, role: 'fulfilment' };

  assert.equal((await asAdmin('POST', '/accounts', account)).status, 201);
  assert.equal(await login('asha@shop.example', NEW_PASSWORD), 200);

  const text = await (await asAdmin('GET', '/accounts')).text();
  assert.deepEqual(
    JSON.parse(text).accounts.map((staff: { email: string }) => staff.email),
    ['admin@shop.example', 'asha@shop.example', 'fulfilment@shop.example'],
  );
  assert.ok(!text.includes('argon2'));

  assert.equal((await asAdmin('POST', '/accounts', account)).status, 409);
  assert.equal((await asAdmin('POST', '/accounts', { ...account, email: 'b@shop.example', password: 'short' })).status, 400);
  assert.equal((await asAdmin('POST', '/accounts', { ...account, email: 'b@shop.example', role: 'owner' })).status, 400);
});

test('keeps fulfilment staff away from accounts', async (t) => {
  const { asFulfilment, login } = await startWithTeam(t);
  const account = { email: 'asha@shop.example', password: NEW_PASSWORD, role: 'admin' };

  assert.equal((await asFulfilment('GET', '/accounts')).status, 403);
  assert.equal((await asFulfilment('POST', '/accounts', account)).status, 403);
  assert.equal((await asFulfilment('PUT', '/accounts/2/role', { role: 'admin' })).status, 403);
  assert.equal((await asFulfilment('PUT', '/accounts/1/password', { password: NEW_PASSWORD })).status, 403);
  assert.equal((await asFulfilment('DELETE', '/accounts/1')).status, 403);
  assert.equal(await login('admin@shop.example', PASSWORD), 200);
});

test('applies a new role to a session that is already open', async (t) => {
  const { asAdmin, asFulfilment } = await startWithTeam(t);

  assert.equal((await asAdmin('PUT', '/accounts/2/role', { role: 'admin' })).status, 204);
  assert.equal((await readJson(await asFulfilment('GET', '/me'))).role, 'admin');
  assert.equal((await asFulfilment('GET', '/accounts')).status, 200);
});

test('signs an account out when its password is reset or it is removed', async (t) => {
  const { asAdmin, asFulfilment, request, login } = await startWithTeam(t);
  const email = 'fulfilment@shop.example';

  assert.equal((await asAdmin('PUT', '/accounts/2/password', { password: NEW_PASSWORD })).status, 204);
  assert.equal((await asFulfilment('GET', '/me')).status, 401);
  assert.equal(await login(email, PASSWORD), 401);

  const signedIn = await request('POST', '/api/staff/login', { email, password: NEW_PASSWORD });
  const session = { Cookie: signedIn.headers.getSetCookie()[0]!.split(';')[0]! };
  assert.equal((await asAdmin('DELETE', '/accounts/2')).status, 204);
  assert.equal((await request('GET', '/api/staff/me', undefined, session)).status, 401);
  assert.equal(await login(email, NEW_PASSWORD), 401);
  assert.equal((await asAdmin('DELETE', '/accounts/2')).status, 404);
});

test('stops admins locking themselves out', async (t) => {
  const { asAdmin } = await startWithTeam(t);

  assert.equal((await asAdmin('PUT', '/accounts/1/role', { role: 'fulfilment' })).status, 409);
  assert.equal((await asAdmin('PUT', '/accounts/1/password', { password: NEW_PASSWORD })).status, 409);
  assert.equal((await asAdmin('DELETE', '/accounts/1')).status, 409);
  assert.equal((await readJson(await asAdmin('GET', '/me'))).role, 'admin');
});

test('changes your own password and signs out your other devices', async (t) => {
  const { asFulfilment, request, login } = await startWithTeam(t);
  const email = 'fulfilment@shop.example';
  const elsewhere = await request('POST', '/api/staff/login', { email, password: PASSWORD });
  const otherDevice = { Cookie: elsewhere.headers.getSetCookie()[0]!.split(';')[0]! };
  const change = (currentPassword: string, newPassword: string) =>
    asFulfilment('PUT', '/me/password', { currentPassword, newPassword });

  assert.equal((await change('wrong', NEW_PASSWORD)).status, 400);
  assert.equal((await change(PASSWORD, 'short')).status, 400);
  assert.equal((await change(PASSWORD, NEW_PASSWORD)).status, 204);

  assert.equal((await asFulfilment('GET', '/me')).status, 200);
  assert.equal((await request('GET', '/api/staff/me', undefined, otherDevice)).status, 401);
  assert.equal(await login(email, NEW_PASSWORD), 200);
});
