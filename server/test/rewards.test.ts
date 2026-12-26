import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { fromBazaarPoints, pointsEarnedBy } from '../src/rewards.ts';
import { anOrder, readJson, startServer } from './support.ts';

/** Asha, with one delivered order of Rs. 54,350: 3,804 points. */
async function startWithPoints(t: TestContext) {
  const server = await startServer(t);
  const headers = await server.signIn('fulfilment');
  const setStatus = (id: number, status: string) =>
    server.request('PATCH', `/api/staff/orders/${id}`, { status }, headers);
  const asha = await server.signInCustomer('asha');
  await server.placeOrder(anOrder(), asha);
  await setStatus(1, 'delivered');

  const rewards = async (customer = asha) =>
    (await readJson(await server.request('GET', '/api/account', undefined, customer))).rewards;
  const balance = async () => (await rewards()).balance;
  const spend = (points: number, changes = {}, customer = asha) =>
    server.placeOrder(
      { ...anOrder(), points, expectedTotalNpr: 54350 - points, ...changes },
      customer,
    );
  return { ...server, headers, setStatus, rewards, balance, spend };
}

test('gives points once an order is delivered', async (t) => {
  const { rewards, balance, setStatus } = await startWithPoints(t);

  assert.deepEqual(await rewards(), { balance: 3804, pointValueNpr: 1 });
  await setStatus(1, 'dispatched');
  assert.equal(await balance(), 0);
});

test('keeps points with the account, whatever phone number was given', async (t) => {
  const { rewards, signInCustomer, spend } = await startWithPoints(t);
  const bina = await signInCustomer('bina');

  assert.equal((await rewards(bina)).balance, 0);
  assert.equal((await spend(100, {}, bina)).status, 409, 'the same phone, another account');
  const customer = { ...anOrder().customer, phone: '9811111111' };
  assert.equal((await spend(100, { customer })).status, 201);
});

test('takes spent points off the total and keeps them until a cancellation', async (t) => {
  const { spend, balance, setStatus, db, request, headers } = await startWithPoints(t);

  const placed = await spend(500);
  assert.equal(placed.status, 201);
  assert.equal((await readJson(placed)).totalNpr, 53850);
  assert.equal(await balance(), 3304);
  const { rows } = await db.query('select total_npr, discount_npr, points_spent from orders where id = 2');
  assert.deepEqual(rows, [{ total_npr: 53850, discount_npr: 500, points_spent: 500 }]);
  const { orders } = await readJson(await request('GET', '/api/staff/orders', undefined, headers));
  assert.equal(orders[0].discountNpr, 500);

  await setStatus(2, 'cancelled');
  assert.equal(await balance(), 3804);
});

test('refuses points the customer does not have', async (t) => {
  const { spend, balance } = await startWithPoints(t);

  assert.equal((await spend(3805)).status, 409);
  assert.equal((await spend(0)).status, 400);
  assert.equal((await spend(-5)).status, 400);
  assert.equal((await spend(100, { expectedTotalNpr: 54350 })).status, 409, 'a total without the discount');
  assert.equal(await balance(), 3804);
});

test('pays for no more than half an order', async (t) => {
  const { spend } = await startWithPoints(t);
  // Rs. 3,200, so half is Rs. 1,600.
  const items = [{ perfumeId: 'heretic-nosferatu', sizeId: '3ml', atomizerId: 'onyx', quantity: 1 }];
  assert.equal((await spend(1601, { items, expectedTotalNpr: 1599 })).status, 409);
  assert.equal((await spend(1600, { items, expectedTotalNpr: 1600 })).status, 201);
});

test('cannot spend the same points twice at once', async (t) => {
  const { spend, balance } = await startWithPoints(t);
  const statuses = await Promise.all([1, 2, 3].map(async () => (await spend(2000)).status));
  assert.deepEqual(statuses.sort(), [201, 409, 409]);
  assert.equal(await balance(), 1804);
});

test('earns 7 points for Rs. 100, which are 10 in the Points Bazaar', () => {
  assert.equal(pointsEarnedBy(100), 7);
  assert.equal(pointsEarnedBy(99), 6);
  assert.equal(fromBazaarPoints(10), 7);
  assert.equal(fromBazaarPoints(150), 105);
  assert.equal(fromBazaarPoints(11), 8, 'never less than it costs');
});

const vial = (quantity = 1) => ({ perfumeId: 'reward-discovery-vial', sizeId: 'reward', quantity });

test('redeems Points Bazaar rewards with points alone', async (t) => {
  const { spend, balance, setStatus, db } = await startWithPoints(t);

  // 3,804 points: two vials (300 bazaar points, so 210) leave 3,594 for cashback.
  const placed = await spend(3594, { items: [...anOrder().items, vial(2)] });
  assert.equal(placed.status, 201);
  assert.equal((await readJson(placed)).totalNpr, 54350 - 3594);
  assert.equal(await balance(), 0);
  const { rows } = await db.query(
    "select points_spent, (select unit_price_npr from order_items where order_id = 2 and perfume_id = 'reward-discovery-vial') as price from orders where id = 2",
  );
  assert.deepEqual(rows, [{ points_spent: 3804, price: 0 }]);

  await setStatus(2, 'cancelled');
  assert.equal(await balance(), 3804);
});

test('refuses rewards the customer cannot pay for', async (t) => {
  const { spend, balance } = await startWithPoints(t);
  const order = (items: unknown[], points?: number) => ({
    items,
    points,
    expectedTotalNpr: 0,
  });

  assert.equal((await spend(0, order([vial(37)]))).status, 409, '5,550 bazaar points, so 3,885');
  assert.equal((await spend(3700, { items: [...anOrder().items, vial(1)], expectedTotalNpr: 54350 - 3700 })).status, 409, 'too much in all');
  const wrongSize = { ...vial(), sizeId: '5ml' };
  assert.equal((await spend(0, order([wrongSize]))).status, 400);
  assert.equal(await balance(), 3804);

  const placed = await spend(0, order([vial(3)]));
  assert.equal(placed.status, 201, 'an order of rewards only');
  assert.equal(await balance(), 3804 - 315);
});
