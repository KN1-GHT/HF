import assert from 'node:assert/strict';
import { test } from 'node:test';
import { anOrder, readJson, SITE_ORIGIN, startServer } from './support.ts';

test('saves an order with prices from the catalogue', async (t) => {
  const { request, db } = await startServer(t);

  const response = await request('POST', '/api/orders', anOrder());
  const placed = await readJson(response);

  assert.equal(response.status, 201);
  assert.match(placed.reference, /^HF-[2-9A-HJ-NP-Z]{8}$/);
  assert.equal(placed.totalNpr, 54350);
  const { rows } = await db.query(
    'select perfume_name, size_label, atomizer_label, unit_price_npr, quantity from order_items order by position',
  );
  assert.deepEqual(rows, [
    { perfume_name: 'HERETIC PARFUM Nosferatu', size_label: '5 ml', atomizer_label: 'Onyx', unit_price_npr: 5350, quantity: 1 },
    { perfume_name: 'HERETIC PARFUM Nosferatu', size_label: '30 ml', atomizer_label: null, unit_price_npr: 24500, quantity: 2 },
  ]);
});

test('returns the first order when the same one is sent again', async (t) => {
  const { request, db } = await startServer(t);
  const order = anOrder();

  const responses = await Promise.all([1, 2, 3].map(() => request('POST', '/api/orders', order)));
  const placed = await Promise.all(responses.map(readJson));

  assert.deepEqual(responses.map((response) => response.status).sort(), [200, 200, 201]);
  assert.equal(new Set(placed.map((order) => order.reference)).size, 1);
  const { rows } = await db.query<{ count: number }>('select count(*)::integer as count from order_items');
  assert.equal(rows[0]?.count, 2);
});

test('tells the shop about a new order once', async (t) => {
  const { request, alerts } = await startServer(t);
  const order = anOrder();

  const { reference } = await readJson(await request('POST', '/api/orders', order));
  await request('POST', '/api/orders', order);
  await request('POST', '/api/orders', { ...anOrder(), expectedTotalNpr: 1 });

  assert.deepEqual(alerts, [{ reference, totalNpr: 54350 }]);
});

test('refuses a total that does not match the catalogue', async (t) => {
  const { request, db } = await startServer(t);

  const response = await request('POST', '/api/orders', { ...anOrder(), expectedTotalNpr: 1 });

  assert.equal(response.status, 409);
  assert.deepEqual((await db.query('select id from orders')).rows, []);
});

test('refuses orders that make no sense', async (t) => {
  const { request } = await startServer(t);
  const order = anOrder();
  const decant = order.items[0]!;
  const bottle = order.items[1]!;
  const cases: [string, unknown, number][] = [
    ['no body', undefined, 400],
    ['no items', { ...order, items: [] }, 400],
    ['negative quantity', { ...order, items: [{ ...bottle, quantity: -1 }] }, 400],
    ['fractional quantity', { ...order, items: [{ ...bottle, quantity: 0.5 }] }, 400],
    ['unknown perfume', { ...order, items: [{ ...bottle, perfumeId: 'nope' }] }, 409],
    ['decant without an atomizer', { ...order, items: [{ ...decant, atomizerId: undefined }] }, 400],
    ['bottle with an atomizer', { ...order, items: [{ ...bottle, atomizerId: 'onyx' }] }, 400],
    ['blank name', { ...order, customer: { ...order.customer, name: '   ' } }, 400],
    ['bad phone', { ...order, customer: { ...order.customer, phone: 'call me' } }, 400],
    ['phone without digits', { ...order, customer: { ...order.customer, phone: '-- -- --' } }, 400],
    ['bad email', { ...order, customer: { ...order.customer, email: 'asha' } }, 400],
  ];

  for (const [name, body, status] of cases) {
    assert.equal((await request('POST', '/api/orders', body)).status, status, name);
  }
});

test('stores SQL in a field as plain text', async (t) => {
  const { request, db } = await startServer(t);
  const order = anOrder();
  order.customer.name = "'); drop table orders; --";

  assert.equal((await request('POST', '/api/orders', order)).status, 201);

  const { rows } = await db.query('select customer_name from orders');
  assert.deepEqual(rows, [{ customer_name: "'); drop table orders; --" }]);
});

test('only lets the website call the public endpoints', async (t) => {
  const { request } = await startServer(t);
  const allowed = (path: string) =>
    request('OPTIONS', path, undefined, {
      Origin: 'https://elsewhere.example',
      'Access-Control-Request-Method': 'POST',
    }).then((response) => response.headers.get('access-control-allow-origin'));

  assert.equal(await allowed('/api/orders'), SITE_ORIGIN);
  assert.equal(await allowed('/api/staff/orders'), null);
});

test('answers malformed JSON with 400', async (t) => {
  const { url } = await startServer(t);
  const response = await fetch(`${url}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{',
  });
  assert.equal(response.status, 400);
});
