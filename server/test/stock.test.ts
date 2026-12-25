import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { anOrder, readJson, startServer } from './support.ts';

const BOTTLE = { itemId: 'heretic-nosferatu', sizeId: 'bottle' };

async function startWithStock(t: TestContext) {
  const server = await startServer(t);
  const headers = await server.signIn('fulfilment');
  const setStock = async (item: { itemId: string; sizeId: string }, quantity: unknown) =>
    (await server.request('PUT', '/api/staff/stock', { ...item, quantity }, headers)).status;
  const left = async (): Promise<Record<string, number>> =>
    (await readJson(await server.request('GET', '/api/stock'))).left;
  const setStatus = async (id: number, status: string) =>
    (await server.request('PATCH', `/api/staff/orders/${id}`, { status }, headers)).status;
  const order = (body = anOrder()) => server.request('POST', '/api/orders', body);
  return { ...server, headers, setStock, left, setStatus, order };
}

test('counts down only what the shop counts', async (t) => {
  const { setStock, left, order } = await startWithStock(t);
  assert.equal((await order()).status, 201);
  assert.deepEqual(await left(), {});

  assert.equal(await setStock(BOTTLE, 3), 204);
  assert.equal((await order()).status, 201);
  assert.deepEqual(await left(), { 'heretic-nosferatu/bottle': 1 });

  const refused = await order();
  assert.equal(refused.status, 409);
  assert.equal(
    (await readJson(refused)).error.message,
    'Only 1 left of HERETIC PARFUM Nosferatu (30 ml).',
  );
  assert.deepEqual(await left(), { 'heretic-nosferatu/bottle': 1 });

  assert.equal(await setStock(BOTTLE, null), 204);
  assert.equal((await order()).status, 201);
});

test('never sells the last one twice', async (t) => {
  const { setStock, left, order } = await startWithStock(t);
  await setStock(BOTTLE, 2);

  const statuses = await Promise.all([1, 2, 3].map(async () => (await order()).status));

  assert.deepEqual(statuses.sort(), [201, 409, 409]);
  assert.deepEqual(await left(), { 'heretic-nosferatu/bottle': 0 });
});

test('takes stock once for a repeated request', async (t) => {
  const { setStock, left, order } = await startWithStock(t);
  await setStock(BOTTLE, 5);
  const body = anOrder();

  await order(body);
  assert.equal((await order(body)).status, 200);
  assert.deepEqual(await left(), { 'heretic-nosferatu/bottle': 3 });
});

test('puts stock back when an order is cancelled', async (t) => {
  const { setStock, left, setStatus, order } = await startWithStock(t);
  await setStock(BOTTLE, 2);
  await order();

  assert.equal(await setStatus(1, 'cancelled'), 204);
  assert.equal(await setStatus(1, 'cancelled'), 204);
  assert.deepEqual(await left(), { 'heretic-nosferatu/bottle': 2 });

  await order();
  assert.equal(await setStatus(1, 'confirmed'), 409, 'the stock has gone to someone else');
  assert.equal(await setStatus(2, 'cancelled'), 204);
  assert.equal(await setStatus(1, 'confirmed'), 204);
  assert.deepEqual(await left(), { 'heretic-nosferatu/bottle': 0 });
});

test('sells a set of chosen scents and counts each one', async (t) => {
  const { setStock, left, order, db } = await startWithStock(t);
  await setStock({ itemId: 'mykonos-senja', sizeId: '5ml' }, 5);
  const set = (scents: string[], extra = {}) => ({
    ...anOrder(),
    items: [{ perfumeId: 'mykonos-new-year-set', sizeId: 'set', scents, quantity: 2, ...extra }],
    expectedTotalNpr: 10_000,
  });
  const scents = ['mykonos-senja', 'mykonos-inferno', 'mykonos-senja', 'mykonos-marbella', 'mykonos-imperium'];

  assert.equal((await order(set(scents))).status, 201);
  assert.deepEqual(await left(), { 'mykonos-senja/5ml': 1 });
  const { rows } = await db.query('select size_label, contents, unit_price_npr from order_items');
  assert.deepEqual(rows, [
    { size_label: '5 × 5 ml', contents: 'Senja × 2, Inferno, Marbella, Imperium', unit_price_npr: 5000 },
  ]);

  assert.equal((await order(set(scents))).status, 409);
  assert.equal((await order(set(scents.slice(1)))).status, 400);
  assert.equal((await order(set([...scents.slice(1), 'heretic-nosferatu']))).status, 400);
  assert.equal((await order(set(scents, { sizeId: 'bottle' }))).status, 400);
});

test('lists every size for staff and refuses unknown ones', async (t) => {
  const { request, headers, setStock } = await startWithStock(t);
  await setStock(BOTTLE, 40);

  const { stock } = await readJson(await request('GET', '/api/staff/stock', undefined, headers));
  const find = (itemId: string, sizeId: string) =>
    stock.find((item: { itemId: string; sizeId: string }) => item.itemId === itemId && item.sizeId === sizeId);
  assert.equal(find('heretic-nosferatu', 'bottle').quantity, 40);
  assert.equal(find('mykonos-senja', '5ml').quantity, null);

  assert.equal(await setStock({ itemId: 'nope', sizeId: 'bottle' }, 1), 400);
  assert.equal(await setStock(BOTTLE, -1), 400);
  assert.equal(await setStock(BOTTLE, 1.5), 400);
});
