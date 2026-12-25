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
