import type { CartItem } from '../types/fragrance';
import { bestUse, rewardPointsIn, type Rewards } from './rewards';
import { getSession } from './session';

/** Null when the site was built without an API, so forms can say so instead of pretending. */
const API_URL: string | null =
  import.meta.env.VITE_API_URL?.replace(/\/+$/, '') || (import.meta.env.DEV ? '' : null);

// A free server sleeps when nobody visits, and takes about a minute to start.
const TIMEOUT_MS = 75_000;

/** An error whose message can be shown to the visitor. */
class RequestError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.status = status;
  }
}

/** Whether the shop no longer knows this visitor, so they have to sign in again. */
export const isSignedOut = (error: unknown) =>
  error instanceof RequestError && error.status === 401;

export const errorMessage = (error: unknown) =>
  error instanceof RequestError ? error.message : 'Something went wrong. Please try again.';

/** Pauses before asking again, in milliseconds. */
const RETRY_AFTER_MS = [2000, 4000, 8000];

/**
 * A sleeping server turns away the first requests while it starts, so ask again.
 * Every request is safe to repeat: orders carry a key that the server recognises.
 */
async function fetchAwake(url: string, init: RequestInit = {}): Promise<Response> {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  for (let attempt = 0; ; attempt++) {
    const pause = navigator.onLine ? RETRY_AFTER_MS[attempt] : undefined;
    try {
      const response = await fetch(url, { ...init, signal });
      if (![502, 503, 504].includes(response.status) || pause === undefined) return response;
    } catch (error) {
      if (signal.aborted || pause === undefined) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, pause));
  }
}

async function request(method: 'GET' | 'POST', path: string, body?: unknown): Promise<Response> {
  if (API_URL === null) throw new RequestError('This is not available online yet.');

  const session = getSession();
  let response: Response;
  try {
    response = await fetchAwake(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(session && { Authorization: `Bearer ${session}` }),
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new RequestError('We could not reach the shop. Check your connection and try again.');
  }
  if (response.ok) return response;

  const answer = (await response.json().catch(() => null)) as {
    error?: { message?: string };
  } | null;
  throw new RequestError(
    answer?.error?.message ?? 'The shop is having trouble. Please try again in a moment.',
    response.status,
  );
}

const post = (path: string, body?: unknown) => request('POST', path, body);

/** Starts a sleeping server while the visitor is still typing. */
export function wakeServer() {
  if (API_URL !== null) fetchAwake(`${API_URL}/api/health`).catch(() => {});
}

/** How many are left of whatever is nearly gone, by "item/size". */
export async function fetchLowStock(): Promise<Record<string, number>> {
  if (API_URL === null) return {};
  const response = await fetchAwake(`${API_URL}/api/stock`);
  if (!response.ok) throw new Error(`Stock answered ${response.status}`);
  return ((await response.json()) as { left: Record<string, number> }).left;
}

export async function unsubscribe(email: string): Promise<void> {
  await post('/api/newsletter/unsubscribe', { email });
}

export async function subscribe(email: string): Promise<void> {
  await post('/api/newsletter', { email });
}

export interface OrderDetails {
  name: string;
  phone: string;
  city: string;
  address: string;
  note: string;
}

interface OrderRequest {
  items: CartItem[];
  details: OrderDetails;
  /** The customer's points, if they want to use them. */
  rewards: Rewards | null;
}

let lastAttempt: { order: string; idempotencyKey: string } | null = null;

/**
 * Sending an identical order again after a failure reuses its key, so the
 * server can tell a retry from a second order.
 */
function idempotencyKeyFor(order: object): string {
  const text = JSON.stringify(order);
  if (lastAttempt?.order !== text) {
    lastAttempt = { order: text, idempotencyKey: crypto.randomUUID() };
  }
  return lastAttempt.idempotencyKey;
}

export async function placeOrder({
  items,
  details: { note, ...customer },
  rewards,
}: OrderRequest): Promise<{ reference: string }> {
  const subtotalNpr = items.reduce((sum, item) => sum + item.priceNpr * item.quantity, 0);
  const { points, discountNpr } = rewards
    ? bestUse(rewards, subtotalNpr, rewardPointsIn(items))
    : { points: 0, discountNpr: 0 };
  const order = {
    customer,
    note,
    // The free gift wrap has given way to the premium box, which is one of the items.
    giftWrap: false,
    items: items.map(({ product, sizeId, atomizer, scents, quantity }) => ({
      perfumeId: product.id,
      sizeId,
      atomizerId: atomizer?.id,
      scents,
      quantity,
    })),
    points: points > 0 ? points : undefined,
    expectedTotalNpr: subtotalNpr - discountNpr,
  };
  const response = await post('/api/orders', { ...order, idempotencyKey: idempotencyKeyFor(order) });
  // The next order is a new one, even if it is for exactly the same things.
  lastAttempt = null;
  return (await response.json()) as { reference: string };
}

/** The two details that together let a customer see an order. */
export interface OrderLookup {
  reference: string;
  phone: string;
}

export type OrderStatus = 'new' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled';

export interface TrackedOrder {
  reference: string;
  status: OrderStatus;
  placedAt: string;
  /** When the order reached each status, where the shop recorded it. */
  reachedAt: Partial<Record<OrderStatus, string>>;
  /** Only on orders from when gift wrap was free. */
  giftWrap: boolean;
  totalNpr: number;
  /** Already taken off the total. */
  discountNpr: number;
  /** Added to the customer's account once the order is delivered. */
  points: number;
  items: {
    perfumeId: string;
    perfumeName: string;
    sizeLabel: string;
    atomizerLabel: string | null;
    /** What is in it, for a set. */
    contents: string | null;
    unitPriceNpr: number;
    quantity: number;
  }[];
}

export async function trackOrder(lookup: OrderLookup): Promise<TrackedOrder> {
  const response = await post('/api/orders/track', lookup);
  return (await response.json()) as TrackedOrder;
}

export interface Account {
  email: string;
  name: string;
  rewards: Rewards;
  /** Newest first. */
  orders: TrackedOrder[];
}

/** The public id that tells Google which shop is asking. */
export async function fetchGoogleClientId(): Promise<string> {
  const response = await request('GET', '/api/account/google');
  return ((await response.json()) as { clientId: string }).clientId;
}

/** Exchanges the credential from Google's button for a session with the shop. */
export async function startSession(credential: string): Promise<string> {
  const response = await post('/api/account/sign-in', { credential });
  return ((await response.json()) as { token: string }).token;
}

export async function endSession(): Promise<void> {
  await post('/api/account/sign-out');
}

export async function fetchAccount(): Promise<Account> {
  const response = await request('GET', '/api/account');
  return (await response.json()) as Account;
}
