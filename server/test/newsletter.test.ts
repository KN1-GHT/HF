import assert from 'node:assert/strict';
import { test } from 'node:test';
import { startServer } from './support.ts';

test('saves an address once, whatever its capitals', async (t) => {
  const { request, db } = await startServer(t);

  const first = await request('POST', '/api/newsletter', { email: ' Asha@Example.com ' });
  const second = await request('POST', '/api/newsletter', { email: 'asha@example.com' });

  assert.equal(first.status, 204);
  assert.equal(second.status, 204);
  const { rows } = await db.query('select email from subscribers');
  assert.deepEqual(rows, [{ email: 'asha@example.com' }]);
});

test('refuses something that is not an email address', async (t) => {
  const { request } = await startServer(t);
  assert.equal((await request('POST', '/api/newsletter', { email: 'asha@' })).status, 400);
});

test('removes an address, and answers the same for one it never had', async (t) => {
  const { request, db } = await startServer(t);
  const unsubscribe = (email: string) => request('POST', '/api/newsletter/unsubscribe', { email });
  await request('POST', '/api/newsletter', { email: 'asha@example.com' });

  assert.equal((await unsubscribe('nobody@example.com')).status, 204);
  assert.equal((await unsubscribe(' Asha@Example.com ')).status, 204);
  assert.equal((await unsubscribe('nope')).status, 400);
  assert.deepEqual((await db.query('select email from subscribers')).rows, []);
});
