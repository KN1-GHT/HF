import { randomInt } from 'node:crypto';
import type { Customer } from '../customers/sessions.ts';
import type { Database, Queryable } from '../db.ts';
import { HttpError } from '../errors.ts';
import {
  describeRewards,
  NPR_PER_POINT,
  pointsEarnedBy,
  redeemPoints,
} from '../rewards.ts';
import { recordStock, retakeStock, returnStock, takeStock } from '../stock.ts';
import {
  ORDER_STATUSES,
  type OrderLine,
  type OrderStatus,
  type PlaceOrder,
  type PricedOrder,
} from './order.ts';
import { subscriberNumber } from './tracking.ts';

export interface PlacedOrder {
  reference: string;
  totalNpr: number;
}

export interface Order extends PlacedOrder {
  id: number;
  customerName: string;
  phone: string;
  email: string | null;
  address: string;
  city: string;
  note: string | null;
  giftWrap: boolean;
  status: OrderStatus;
  createdAt: Date;
  discountNpr: number;
  /** The customer's reward tier, for the perks that come with it. */
  tier: string;
  items: Omit<OrderLine, 'perfumeId'>[];
}

// No 0, 1, I or O, which are easily confused when read out over the phone.
const REFERENCE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

const createReference = () =>
  `HF-${Array.from({ length: 8 }, () => REFERENCE_ALPHABET[randomInt(REFERENCE_ALPHABET.length)]).join('')}`;

/** Makes transactions about the same thing take turns, until each one ends. */
const takeTurns = (tx: Queryable, key: string) =>
  tx.query('select pg_advisory_xact_lock(hashtextextended($1, 0))', [key]);

/** Saves the order, or returns the one already saved under the same idempotency key. */
export async function saveOrder(
  db: Database,
  account: Customer,
  order: PlaceOrder,
  { lines, uses, subtotalNpr, rewardPoints, rewardTiers }: PricedOrder,
): Promise<PlacedOrder & { created: boolean }> {
  return db.transaction(async (tx) => {
    const { customer, points = 0 } = order;

    await takeTurns(tx, `order ${order.idempotencyKey}`);
    const existing = await tx.query<PlacedOrder>(
      'select reference, total_npr as "totalNpr" from orders where idempotency_key = $1 and customer_id = $2',
      [order.idempotencyKey, account.id],
    );
    if (existing.rows[0]) return { ...existing.rows[0], created: false };

    // The same points cannot be spent by two orders at once.
    const spendsPoints = points > 0 || rewardPoints > 0;
    if (spendsPoints) await takeTurns(tx, `rewards ${account.id}`);
    const discountNpr = spendsPoints
      ? await redeemPoints(tx, account.id, { points, rewardPoints, rewardTiers, subtotalNpr })
      : 0;
    const totalNpr = subtotalNpr - discountNpr;
    if (totalNpr !== order.expectedTotalNpr) {
      throw new HttpError(409, 'Our prices have changed. Please refresh the page and check your bag.');
    }
    const taken = await takeStock(tx, uses);

    const inserted = await tx.query<{ id: number; reference: string }>(
      `insert into orders
         (reference, idempotency_key, customer_name, phone, email, address, city, note, gift_wrap,
          total_npr, discount_npr, points_spent, customer_id)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       returning id, reference`,
      [
        createReference(),
        order.idempotencyKey,
        customer.name,
        customer.phone,
        account.email,
        customer.address,
        customer.city,
        order.note ?? null,
        order.giftWrap,
        totalNpr,
        discountNpr,
        points + rewardPoints,
        account.id,
      ],
    );
    const { id, reference } = inserted.rows[0]!;

    await tx.query(
      `insert into order_items
         (order_id, position, perfume_id, perfume_name, size_label, atomizer_label, contents, unit_price_npr, quantity)
       select $1::integer, position, "perfumeId", "perfumeName", "sizeLabel", "atomizerLabel", contents, "unitPriceNpr", quantity
       from jsonb_to_recordset($2::jsonb) as line (
         position smallint, "perfumeId" text, "perfumeName" text, "sizeLabel" text,
         "atomizerLabel" text, contents text, "unitPriceNpr" integer, quantity smallint
       )`,
      [id, JSON.stringify(lines.map((line, position) => ({ ...line, position })))],
    );
    await recordStock(tx, id, taken);
    return { reference, totalNpr, created: true };
  });
}

export interface OrderPage {
  status?: OrderStatus;
  /** Part of an order number, a name or a phone number. */
  search?: string;
  /** Return orders older than this id. */
  before?: number;
  limit: number;
}

/** Newest first. The items come back with their orders, in a single query. */
export async function listOrders(
  db: Database,
  { status, search, before, limit }: OrderPage,
): Promise<Order[]> {
  // Phone numbers are stored as typed, so compare digits. Text with letters in it
  // is a name or an order number, whose digits should not match someone's phone.
  const phoneDigits = search && !/\p{L}/u.test(search) ? subscriberNumber(search) : '';
  const { rows } = await db.query<Omit<Order, 'tier'> & { earned: number }>(
    `select
       o.discount_npr as "discountNpr",
       (
         select coalesce(sum(past.total_npr / $6::integer), 0)::integer
         from orders past
         where past.customer_id = o.customer_id and past.status = 'delivered'
       ) as earned,
       o.id, o.reference, o.customer_name as "customerName", o.phone, o.email, o.address, o.city,
       o.note, o.gift_wrap as "giftWrap", o.total_npr as "totalNpr", o.status,
       o.created_at as "createdAt",
       (
         select json_agg(json_build_object(
           'perfumeName', i.perfume_name,
           'sizeLabel', i.size_label,
           'atomizerLabel', i.atomizer_label,
           'contents', i.contents,
           'unitPriceNpr', i.unit_price_npr,
           'quantity', i.quantity
         ) order by i.position)
         from order_items i
         where i.order_id = o.id
       ) as items
     from orders o
     where ($1::text is null or o.status = $1)
       and ($2::integer is null or o.id < $2)
       and (
         $4::text is null
         or strpos(lower(o.reference), lower($4)) > 0
         or strpos(lower(o.customer_name), lower($4)) > 0
         or ($5::text <> '' and strpos(regexp_replace(o.phone, '\\D', '', 'g'), $5) > 0)
       )
     order by o.id desc
     limit $3`,
    [status ?? null, before ?? null, limit, search || null, phoneDigits, NPR_PER_POINT],
  );
  return rows.map(({ earned, ...order }) => ({ ...order, tier: describeRewards(earned, 0).tier }));
}

/** What a customer may see about an order. Names and addresses are left out. */
export interface TrackedOrder extends PlacedOrder {
  status: OrderStatus;
  placedAt: Date;
  giftWrap: boolean;
  discountNpr: number;
  /** Added to the customer's account once the order is delivered. */
  points: number;
  /** When the order last reached each status, where we know. */
  reachedAt: Partial<Record<OrderStatus, string>>;
  items: OrderLine[];
}

type OrderRow = Omit<TrackedOrder, 'points'> & { hasAccount: boolean };

const TRACKED_COLUMNS = `
       o.customer_id is not null as "hasAccount",
       o.reference, o.status, o.created_at as "placedAt",
       o.discount_npr as "discountNpr",
       o.gift_wrap as "giftWrap", o.total_npr as "totalNpr",
       (
         select coalesce(json_object_agg(c.status, c.changed_at), '{}')
         from (
           select status, max(changed_at) as changed_at
           from order_status_changes
           where order_id = o.id
           group by status
         ) c
       ) as "reachedAt",
       (
         select json_agg(json_build_object(
           'perfumeId', i.perfume_id,
           'perfumeName', i.perfume_name,
           'sizeLabel', i.size_label,
           'atomizerLabel', i.atomizer_label,
           'contents', i.contents,
           'unitPriceNpr', i.unit_price_npr,
           'quantity', i.quantity
         ) order by i.position)
         from order_items i
         where i.order_id = o.id
       ) as items`;

const describeOrder = ({ hasAccount, ...order }: OrderRow): TrackedOrder => ({
  ...order,
  points: hasAccount ? pointsEarnedBy(order.totalNpr) : 0,
});

/** The phone number is returned apart from the order, for checking who is asking. */
export async function findOrderForTracking(
  db: Database,
  reference: string,
): Promise<{ order: TrackedOrder; phone: string } | undefined> {
  const { rows } = await db.query<OrderRow & { phone: string }>(
    `select o.phone, ${TRACKED_COLUMNS}
     from orders o
     where o.reference = $1`,
    [reference],
  );
  if (!rows[0]) return undefined;
  const { phone, ...order } = rows[0];
  return { phone, order: describeOrder(order) };
}

/** Enough for any customer so far, without letting one request grow without end. */
const HISTORY_LIMIT = 100;

/** A customer's own orders, newest first. */
export async function listCustomerOrders(
  db: Database,
  customerId: number,
): Promise<TrackedOrder[]> {
  const { rows } = await db.query<OrderRow>(
    `select ${TRACKED_COLUMNS}
     from orders o
     where o.customer_id = $1
     order by o.id desc
     limit $2`,
    [customerId, HISTORY_LIMIT],
  );
  return rows.map(describeOrder);
}

/**
 * Records when the status changed, and keeps the counted stock in step with
 * cancellations. False when there is no such order.
 */
export async function updateOrderStatus(
  db: Database,
  id: number,
  status: OrderStatus,
): Promise<boolean> {
  return db.transaction(async (tx) => {
    const { rows } = await tx.query<{ status: OrderStatus }>(
      'select status from orders where id = $1 for update',
      [id],
    );
    const previous = rows[0]?.status;
    if (!previous) return false;
    if (previous === status) return true;

    if (status === 'cancelled') await returnStock(tx, id);
    if (previous === 'cancelled') await retakeStock(tx, id);
    await tx.query('update orders set status = $2 where id = $1', [id, status]);
    await tx.query('insert into order_status_changes (order_id, status) values ($1, $2)', [
      id,
      status,
    ]);
    return true;
  });
}

export async function countOrders(db: Database): Promise<Record<OrderStatus, number>> {
  const { rows } = await db.query<{ status: OrderStatus; count: number }>(
    'select status, count(*)::integer as count from orders group by status',
  );
  const counts = new Map(rows.map(({ status, count }) => [status, count]));
  return Object.fromEntries(
    ORDER_STATUSES.map((status) => [status, counts.get(status) ?? 0]),
  ) as Record<OrderStatus, number>;
}

interface Sales {
  orders: number;
  totalNpr: number;
}

export type SalesSummary = Record<'today' | 'week' | 'month', Sales>;

/** Orders placed today, in the last 7 days and this month, by Nepal's clock. Skips cancelled ones. */
export async function summarizeSales(db: Database): Promise<SalesSummary> {
  const { rows } = await db.query<SalesSummary>(
    `with nepal as (
       select date_trunc('day', now() at time zone 'Asia/Kathmandu') as today
     ), placed as (
       select total_npr, created_at at time zone 'Asia/Kathmandu' as placed_at
       from orders
       where status <> 'cancelled'
     ), since as (
       select 'today' as period, today as start from nepal
       union all select 'week', today - interval '6 days' from nepal
       union all select 'month', date_trunc('month', today) from nepal
     ), sales as (
       select period, json_build_object(
         'orders', count(total_npr),
         'totalNpr', coalesce(sum(total_npr), 0)
       ) as sales
       from since left join placed on placed_at >= start
       group by period
     )
     select
       (select sales from sales where period = 'today') as today,
       (select sales from sales where period = 'week') as week,
       (select sales from sales where period = 'month') as month`,
  );
  return rows[0]!;
}
