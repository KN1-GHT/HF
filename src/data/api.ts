import type { CartItem } from '../types/fragrance';

/** Null when the site was built without an API, so forms can say so instead of pretending. */
const API_URL: string | null =
  import.meta.env.VITE_API_URL?.replace(/\/+$/, '') || (import.meta.env.DEV ? '' : null);

// A free server sleeps when nobody visits, and takes about a minute to start.
const TIMEOUT_MS = 75_000;

/** An error whose message can be shown to the visitor. */
class RequestError extends Error {}

export const errorMessage = (error: unknown) =>
  error instanceof RequestError ? error.message : 'Something went wrong. Please try again.';

async function post(path: string, body: unknown): Promise<Response> {
  if (API_URL === null) throw new RequestError('This is not available online yet.');

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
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
  );
}

/** Starts a sleeping server while the customer is still looking at their bag. */
export function wakeServer() {
  if (API_URL !== null) fetch(`${API_URL}/api/health`).catch(() => {});
}

export async function subscribe(email: string): Promise<void> {
  await post('/api/newsletter', { email });
}

export interface OrderDetails {
  name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  note: string;
}

interface OrderRequest {
  items: CartItem[];
  details: OrderDetails;
  giftWrap: boolean;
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
  giftWrap,
}: OrderRequest): Promise<{ reference: string }> {
  const order = {
    customer,
    note,
    giftWrap,
    items: items.map(({ fragrance, sizeId, atomizer, quantity }) => ({
      perfumeId: fragrance.id,
      sizeId,
      atomizerId: atomizer?.id,
      quantity,
    })),
    expectedTotalNpr: items.reduce((sum, item) => sum + item.priceNpr * item.quantity, 0),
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
  giftWrap: boolean;
  totalNpr: number;
  items: {
    perfumeId: string;
    perfumeName: string;
    sizeLabel: string;
    atomizerLabel: string | null;
    unitPriceNpr: number;
    quantity: number;
  }[];
}

export async function trackOrder(lookup: OrderLookup): Promise<TrackedOrder> {
  const response = await post('/api/orders/track', lookup);
  return (await response.json()) as TrackedOrder;
}
