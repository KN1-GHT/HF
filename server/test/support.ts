import type { AddressInfo } from 'node:net';
import { randomUUID } from 'node:crypto';
import { after, type TestContext } from 'node:test';
import type { Redis } from 'ioredis';
import { pino } from 'pino';
import { createApp } from '../src/app.ts';
import { loadConfig } from '../src/config.ts';
import { connectEmbedded, migrate } from '../src/db.ts';
import type { OrderNews } from '../src/customer-emails.ts';
import { HttpError } from '../src/errors.ts';
import type { PlacedOrder } from '../src/orders/repository.ts';
import { createStaff, type Role } from '../src/staff/accounts.ts';

export const SITE_ORIGIN = 'https://shop.example';
export const PASSWORD = 'correct horse battery';

// Starting Postgres takes over a second, so each test file does it once.
const db = await connectEmbedded();
await migrate(db);
after(() => db.close());

/** Stands in for Google: "google:asha" is Asha's credential. */
const verifyTestAccount = async (credential: string) => {
  const name = /^google:(\w+)$/.exec(credential)?.[1];
  if (!name) throw new HttpError(401, 'Not an account.');
  return { googleId: `id-${name}`, email: `${name}@gmail.example`, name };
};

interface Options {
  redis?: Redis;
  production?: boolean;
}

/** A server on a free port, closed when the test ends. Empties the database first. */
export async function startServer(t: TestContext, { redis, production = false }: Options = {}) {
  await db.query('truncate staff, sessions, customers, customer_sessions, customer_tokens, orders, order_items, order_status_changes, order_stock, stock, subscribers restart identity');
  const config = loadConfig({
    NODE_ENV: production ? 'production' : 'test',
    DATABASE_URL: 'postgres://unused.example/db',
    SITE_ORIGIN,
    GOOGLE_CLIENT_ID: 'test-client',
  });
  const alerts: PlacedOrder[] = [];
  const customerNews: OrderNews[] = [];
  const app = createApp({
    config,
    db,
    redis,
    logger: pino({ level: 'silent' }),
    alertStaff: (order) => alerts.push(order),
    emailCustomer: (news) => customerNews.push(news),
    google: { clientId: 'test-client', verify: verifyTestAccount },
  });
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  });

  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const request = (method: string, path: string, body?: unknown, headers: Record<string, string> = {}) =>
    fetch(url + path, {
      method,
      headers: { ...(body !== undefined && { 'Content-Type': 'application/json' }), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });

  /** Creates an account, signs in and returns the cookie header. */
  const signIn = async (role: Role) => {
    const email = `${role}@shop.example`;
    await createStaff(db, { email, password: PASSWORD, role });
    const response = await request('POST', '/api/staff/login', { email, password: PASSWORD });
    return { Cookie: response.headers.getSetCookie()[0]!.split(';')[0]! };
  };

  /** Signs a customer in and returns their headers. */
  const signInCustomer = async (name = 'asha') => {
    const response = await request('POST', '/api/account/sign-in', { credential: `google:${name}` });
    return { Authorization: `Bearer ${(await readJson(response)).token}` };
  };

  let asha: ReturnType<typeof signInCustomer> | undefined;
  /** Orders as Asha, unless given another customer's headers. */
  const placeOrder = async (body: unknown = anOrder(), headers?: Record<string, string>) =>
    request('POST', '/api/orders', body, headers ?? (await (asha ??= signInCustomer())));

  return { db, url, alerts, customerNews, request, signIn, signInCustomer, placeOrder };
}

// oxlint-disable-next-line typescript/no-explicit-any -- the assertions check the shape
export const readJson = (response: Response) => response.json() as Promise<any>;

/** One 5 ml Nosferatu decant and two full bottles of it. */
export const anOrder = () => ({
  idempotencyKey: randomUUID() as string,
  customer: {
    name: 'Asha Rai',
    phone: '+977 9800000000',
    city: 'Kathmandu',
    address: 'Jhamsikhel, near the park',
  },
  note: '',
  giftWrap: true,
  items: [
    { perfumeId: 'heretic-nosferatu', sizeId: '5ml', atomizerId: 'onyx', quantity: 1 },
    { perfumeId: 'heretic-nosferatu', sizeId: 'bottle', quantity: 2 },
  ] as { perfumeId: string; sizeId: string; atomizerId?: string; quantity: number }[],
  expectedTotalNpr: 5350 + 2 * 24500,
});
