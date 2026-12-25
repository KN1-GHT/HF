import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { pino } from 'pino';
import { loadConfig } from '../src/config.ts';
import { createOrderAlerts } from '../src/order-alerts.ts';

const order = { reference: 'HF-ABCD2345', totalNpr: 118790 };
const settings = {
  RESEND_API_KEY: 'key',
  ORDER_ALERT_EMAIL: 'shop@example.com',
  RENDER_EXTERNAL_URL: 'https://api.example',
};

test('emails the order number and total, and nothing about the customer', async (t) => {
  const send = t.mock.method(globalThis, 'fetch', async () => new Response('{}'));

  createOrderAlerts(loadConfig(settings), pino({ level: 'silent' }))(order);

  const [url, options] = send.mock.calls[0]!.arguments as unknown as [string, { body: string }];
  assert.equal(url, 'https://api.resend.com/emails');
  const body = JSON.parse(options.body);
  assert.deepEqual(body.to, ['shop@example.com']);
  assert.equal(body.subject, 'New order HF-ABCD2345, Rs. 1,18,790');
  assert.match(body.text, /https:\/\/api\.example\/staff\//);
});

test('logs a failure without the key, and does not throw', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('{}', { status: 500 }));
  let log = '';
  const logger = pino({}, { write: (line: string) => (log += line) });

  createOrderAlerts(loadConfig({ ...settings, RESEND_API_KEY: 'secret-key' }), logger)(order);
  await setImmediate();

  assert.match(log, /order alert not sent/);
  assert.ok(!log.includes('secret-key'));
});

test('stays off without both settings', async (t) => {
  const send = t.mock.method(globalThis, 'fetch', async () => new Response('{}'));
  const config = loadConfig({ ...settings, ORDER_ALERT_EMAIL: '' });
  createOrderAlerts(config, pino({ level: 'silent' }))(order);
  assert.equal(send.mock.callCount(), 0);
});
