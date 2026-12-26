import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { describeRewards } from '../src/rewards.ts';
import { anOrder, readJson, startServer } from './support.ts';

/** Asha, with one delivered order of Rs. 54,350: 543 points. */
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

  assert.deepEqual(await rewards(), {
    balance: 543,
    tier: 'The Explorer',
    pointValueNpr: 1,
    next: { tier: 'The Curator', pointsNeeded: 458 },
  });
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
  assert.equal(await balance(), 43);
  const { rows } = await db.query('select total_npr, discount_npr, points_spent from orders where id = 2');
  assert.deepEqual(rows, [{ total_npr: 53850, discount_npr: 500, points_spent: 500 }]);
  const { orders } = await readJson(await request('GET', '/api/staff/orders', undefined, headers));
  assert.deepEqual([orders[0].discountNpr, orders[0].tier], [500, 'The Explorer']);

  await setStatus(2, 'cancelled');
  assert.equal(await balance(), 543);
});

test('refuses points the customer does not have', async (t) => {
  const { spend, balance } = await startWithPoints(t);

  assert.equal((await spend(544)).status, 409);
  assert.equal((await spend(0)).status, 400);
  assert.equal((await spend(-5)).status, 400);
  assert.equal((await spend(100, { expectedTotalNpr: 54350 })).status, 409, 'a total without the discount');
  assert.equal(await balance(), 543);
});

test('pays for no more than half an order', async (t) => {
  const { spend, db } = await startWithPoints(t);
  const items = [{ perfumeId: 'heretic-nosferatu', sizeId: '3ml', atomizerId: 'onyx', quantity: 1 }];
  await db.query('update orders set total_npr = 99000 where id = 1');
  await db.query(
    "insert into orders (reference, idempotency_key, customer_name, phone, address, city, gift_wrap, total_npr, status, customer_id) select 'HF-33333333', gen_random_uuid(), 'x', phone, 'x', 'x', false, 99000, 'delivered', customer_id from orders where id = 1",
  );
  // 1,980 points make a Curator, whose points are worth Rs. 1.5.
  assert.equal((await spend(1067, { items, expectedTotalNpr: 1600 })).status, 409);
  assert.equal((await spend(1066, { items, expectedTotalNpr: 1601 })).status, 201);
});

test('cannot spend the same points twice at once', async (t) => {
  const { spend, balance } = await startWithPoints(t);
  const statuses = await Promise.all([1, 2, 3].map(async () => (await spend(400)).status));
  assert.deepEqual(statuses.sort(), [201, 409, 409]);
  assert.equal(await balance(), 143);
});

test('works out the tier from points earned, not points left', () => {
  assert.equal(describeRewards(1000, 0).tier, 'The Explorer');
  assert.deepEqual(describeRewards(1001, 900), {
    balance: 101,
    tier: 'The Curator',
    pointValueNpr: 1.5,
    next: { tier: 'The Connoisseur', pointsNeeded: 2500 },
  });
  assert.equal(describeRewards(7501, 0).next, null);
  assert.equal(describeRewards(100, 300).balance, 0);
});

const vial = (quantity = 1) => ({ perfumeId: 'reward-discovery-vial', sizeId: 'reward', quantity });

test('redeems Points Bazaar rewards with points alone', async (t) => {
  const { spend, balance, setStatus, db } = await startWithPoints(t);

  // 543 points: two vials (300) leave 243 for the discount.
  const placed = await spend(243, { items: [...anOrder().items, vial(2)] });
  assert.equal(placed.status, 201);
  assert.equal((await readJson(placed)).totalNpr, 54350 - 243);
  assert.equal(await balance(), 0);
  const { rows } = await db.query(
    "select points_spent, (select unit_price_npr from order_items where order_id = 2 and perfume_id = 'reward-discovery-vial') as price from orders where id = 2",
  );
  assert.deepEqual(rows, [{ points_spent: 543, price: 0 }]);

  await setStatus(2, 'cancelled');
  assert.equal(await balance(), 543);
});

test('refuses rewards the customer cannot pay for or has not reached', async (t) => {
  const { spend, balance } = await startWithPoints(t);
  const order = (items: unknown[], points?: number) => ({
    items,
    points,
    expectedTotalNpr: 0,
  });

  assert.equal((await spend(0, order([vial(4)]))).status, 409, '600 points of vials');
  assert.equal((await spend(100, { items: [...anOrder().items, vial(3)] })).status, 409, 'too much in all');
  const caseItem = { perfumeId: 'reward-leather-case', sizeId: 'reward', quantity: 1 };
  assert.equal((await spend(0, order([caseItem]))).status, 403, 'a Curator reward');
  const wrongSize = { ...vial(), sizeId: '5ml' };
  assert.equal((await spend(0, order([wrongSize]))).status, 400);
  assert.equal(await balance(), 543);

  const placed = await spend(0, { items: [vial(3)], points: undefined, expectedTotalNpr: 0 });
  assert.equal(placed.status, 201, 'an order of rewards only');
  assert.equal(await balance(), 93);
});
