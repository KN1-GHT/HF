import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isSamePhone, normalizeReference, subscriberNumber } from '../src/orders/tracking.ts';
import { anOrder, readJson, startServer } from './support.ts';

const PHONE = '9800000000';

async function startWithOrder(t: Parameters<typeof startServer>[0]) {
  const server = await startServer(t);
  const placed = await readJson(await server.request('POST', '/api/orders', anOrder()));
  const reference: string = placed.reference;
  const track = (phone = PHONE, number = reference) =>
    server.request('POST', '/api/orders/track', { reference: number, phone });
  return { ...server, reference, track };
}

test('shows an order without any contact details', async (t) => {
  const { track, reference } = await startWithOrder(t);

  const response = await track();
  const { placedAt, ...order } = await readJson(response);

  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.ok(Math.abs(Date.now() - Date.parse(placedAt)) < 60_000);
  assert.deepEqual(order, {
    reference,
    status: 'new',
    giftWrap: true,
    totalNpr: 54350,
    discountNpr: 0,
    points: 543,
    rewards: {
      balance: 0,
      tier: 'The Explorer',
      pointValueNpr: 1,
      next: { tier: 'The Curator', pointsNeeded: 1001 },
    },
    reachedAt: {},
    items: [
      {
        perfumeId: 'heretic-nosferatu',
        perfumeName: 'HERETIC PARFUM Nosferatu',
        sizeLabel: '5 ml',
        atomizerLabel: 'Onyx',
        contents: null,
        unitPriceNpr: 5350,
        quantity: 1,
      },
      {
        perfumeId: 'heretic-nosferatu',
        perfumeName: 'HERETIC PARFUM Nosferatu',
        sizeLabel: '30 ml',
        atomizerLabel: null,
        contents: null,
        unitPriceNpr: 24500,
        quantity: 2,
      },
    ],
  });
});

test('gives the same answer for a wrong phone and an unknown order', async (t) => {
  const { track } = await startWithOrder(t);
  const read = async (response: Response) => [response.status, await response.text()];

  const wrongPhone = await read(await track('9811111111'));

  assert.equal(wrongPhone[0], 404);
  assert.deepEqual(await read(await track(PHONE, 'HF-22222222')), wrongPhone);
});

test('dates each status change, once', async (t) => {
  const { track, request, signIn, db } = await startWithOrder(t);
  const headers = await signIn('fulfilment');
  const move = async (status: string) =>
    assert.equal((await request('PATCH', '/api/staff/orders/1', { status }, headers)).status, 204);

  await move('confirmed');
  await move('confirmed');
  await move('dispatched');

  const order = await readJson(await track());
  assert.equal(order.status, 'dispatched');
  assert.deepEqual(Object.keys(order.reachedAt).sort(), ['confirmed', 'dispatched']);
  assert.ok(Date.parse(order.reachedAt.confirmed) <= Date.parse(order.reachedAt.dispatched));
  const { rows } = await db.query('select status from order_status_changes order by id');
  assert.deepEqual(rows, [{ status: 'confirmed' }, { status: 'dispatched' }]);
});

test('stops someone guessing', async (t) => {
  const { track, request } = await startWithOrder(t);
  for (let count = 0; count < 30; count++) {
    assert.equal((await track('9811111111')).status, 404);
  }
  assert.equal((await track()).status, 429);
  // Customers on the same address can still order.
  assert.equal((await request('POST', '/api/orders', anOrder())).status, 201);
});

test('refuses a lookup without both details', async (t) => {
  const { track } = await startWithOrder(t);
  assert.equal((await track('')).status, 400);
  assert.equal((await track(PHONE, ' ')).status, 400);
});

test('reads order numbers however they are typed', () => {
  for (const typed of ['HF-ABCD2345', 'hf-abcd2345', ' HF ABCD 2345 ', 'abcd2345']) {
    assert.equal(normalizeReference(typed), 'HF-ABCD2345', typed);
  }
  assert.equal(normalizeReference('HFCD2345'), 'HF-HFCD2345');
});

test('reads phone numbers the same way in the database', async (t) => {
  const { request, db } = await startServer(t);
  const phones = ['+977 9800000000', '009779800000000', '980-0000000', '+977 1 5551234', '01-5551234', '9771234567'];
  for (const phone of phones) {
    const order = anOrder();
    order.customer.phone = phone;
    assert.equal((await request('POST', '/api/orders', order)).status, 201, phone);
  }
  const { rows } = await db.query<{ phone: string; phone_key: string }>('select phone, phone_key from orders');
  for (const { phone, phone_key } of rows) assert.equal(phone_key, subscriberNumber(phone), phone);
});

test('compares phone numbers however they are typed', () => {
  assert.ok(isSamePhone('+977 9800000000', '980-0000000'));
  assert.ok(isSamePhone('009779800000000', '9800000000'));
  assert.ok(isSamePhone('+977 1 5551234', '01-5551234'));
  assert.ok(!isSamePhone('9800000000', '9800000001'));
  assert.ok(!isSamePhone('9800000000', '0000000'));
  assert.ok(!isSamePhone('-------', '-------'));
});
