import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Redis } from 'ioredis';
import { readJson, startServer } from './support.ts';

const attempt = { email: 'admin@shop.example', password: 'wrong' };

test('stops repeated failed sign-ins', async (t) => {
  const { request } = await startServer(t);
  for (let count = 0; count < 10; count++) {
    assert.equal((await request('POST', '/api/staff/login', attempt)).status, 401);
  }
  const blocked = await request('POST', '/api/staff/login', attempt);
  assert.equal(blocked.status, 429);
  assert.match((await readJson(blocked)).error.message, /Too many attempts/);
});

// Needs a real server: the limiter runs Lua scripts inside Redis. CI provides one.
const redisUrl = process.env.REDIS_URL;

test('shares the count between servers through Redis', { skip: !redisUrl }, async (t) => {
  const redis = new Redis(redisUrl!);
  t.after(() => redis.disconnect());
  await redis.flushdb();
  const first = await startServer(t, { redis });
  const second = await startServer(t, { redis });

  for (let count = 0; count < 10; count++) {
    const server = count % 2 ? first : second;
    assert.equal((await server.request('POST', '/api/staff/login', attempt)).status, 401);
  }
  assert.equal((await first.request('POST', '/api/staff/login', attempt)).status, 429);
  assert.equal((await second.request('POST', '/api/staff/login', attempt)).status, 429);
});
