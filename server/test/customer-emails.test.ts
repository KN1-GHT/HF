import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pino } from 'pino';
import { loadConfig } from '../src/config.ts';
import { createCustomerEmails } from '../src/customer-emails.ts';
import { startServer } from './support.ts';

const logger = pino({ level: 'silent' });
const settings = { RESEND_API_KEY: 'key', ORDER_FROM_EMAIL: 'orders@shop.example' };
const order = { reference: 'HF-ABCD2345', totalNpr: 118790, email: 'asha@gmail.example' };

test('writes to the customer from the shop', (t) => {
  const send = t.mock.method(globalThis, 'fetch', async () => new Response('{}'));
  createCustomerEmails(loadConfig(settings), logger)({ ...order, event: 'placed' });
  const [, options] = send.mock.calls[0]!.arguments as unknown as [string, { body: string }];
  const body = JSON.parse(options.body);
  assert.deepEqual(body.to, ['asha@gmail.example']);
  assert.equal(body.from, 'Himalayan Fragrance <orders@shop.example>');
  assert.match(body.text, /Rs\. 1,18,790/);
});

test('stays off without a sender or an address', (t) => {
  const send = t.mock.method(globalThis, 'fetch', async () => new Response('{}'));
  createCustomerEmails(loadConfig({ RESEND_API_KEY: 'key' }), logger)({ ...order, event: 'placed' });
  createCustomerEmails(loadConfig(settings), logger)({ ...order, email: null, event: 'placed' });
  assert.equal(send.mock.callCount(), 0);
});

test('tells the customer once when an order is placed, and when it is dispatched', async (t) => {
  const { placeOrder, request, signIn, customerNews } = await startServer(t);
  const { reference } = (await (await placeOrder()).json()) as { reference: string };
  const staff = await signIn('fulfilment');
  for (const status of ['confirmed', 'dispatched', 'dispatched', 'delivered']) {
    await request('PATCH', '/api/staff/orders/1', { status }, staff);
  }
  const about = { reference, totalNpr: 54350, email: 'asha@gmail.example' };
  assert.deepEqual(customerNews, [
    { ...about, event: 'placed' },
    { ...about, event: 'dispatched' },
  ]);
});
