import { randomInt } from 'node:crypto';
import type { Database } from '../db.ts';
import type { OrderLine, OrderStatus, PlaceOrder } from './order.ts';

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
  items: Omit<OrderLine, 'perfumeId'>[];
}

// No 0, 1, I or O, which are easily confused when read out over the phone.
const REFERENCE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

const createReference = () =>
  `HF-${Array.from({ length: 8 }, () => REFERENCE_ALPHABET[randomInt(REFERENCE_ALPHABET.length)]).join('')}`;

/** Saves the order, or returns the one already saved under the same idempotency key. */
export async function saveOrder(
  db: Database,
  order: PlaceOrder,
  lines: OrderLine[],
  totalNpr: number,
): Promise<PlacedOrder & { created: boolean }> {
  return db.transaction(async (tx) => {
    const { customer } = order;
    const inserted = await tx.query<{ id: number; reference: string }>(
      `insert into orders
         (reference, idempotency_key, customer_name, phone, email, address, city, note, gift_wrap, total_npr)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       on conflict (idempotency_key) do nothing
       returning id, reference`,
      [
        createReference(),
        order.idempotencyKey,
        customer.name,
        customer.phone,
        customer.email ?? null,
        customer.address,
        customer.city,
        order.note ?? null,
        order.giftWrap,
        totalNpr,
      ],
    );

    const row = inserted.rows[0];
    if (!row) {
      const existing = await tx.query<PlacedOrder>(
        'select reference, total_npr as "totalNpr" from orders where idempotency_key = $1',
        [order.idempotencyKey],
      );
      return { ...existing.rows[0]!, created: false };
    }

    await tx.query(
      `insert into order_items
         (order_id, position, perfume_id, perfume_name, size_label, atomizer_label, unit_price_npr, quantity)
       select $1::integer, position, "perfumeId", "perfumeName", "sizeLabel", "atomizerLabel", "unitPriceNpr", quantity
       from jsonb_to_recordset($2::jsonb) as line (
         position smallint, "perfumeId" text, "perfumeName" text, "sizeLabel" text,
         "atomizerLabel" text, "unitPriceNpr" integer, quantity smallint
       )`,
      [row.id, JSON.stringify(lines.map((line, position) => ({ ...line, position })))],
    );
    return { reference: row.reference, totalNpr, created: true };
  });
}

export interface OrderPage {
  status?: OrderStatus;
  /** Return orders older than this id. */
  before?: number;
  limit: number;
}

/** Newest first. The items come back with their orders, in a single query. */
export async function listOrders(db: Database, { status, before, limit }: OrderPage): Promise<Order[]> {
  const { rows } = await db.query<Order>(
    `select
       o.id, o.reference, o.customer_name as "customerName", o.phone, o.email, o.address, o.city,
       o.note, o.gift_wrap as "giftWrap", o.total_npr as "totalNpr", o.status,
       o.created_at as "createdAt",
       (
         select json_agg(json_build_object(
           'perfumeName', i.perfume_name,
           'sizeLabel', i.size_label,
           'atomizerLabel', i.atomizer_label,
           'unitPriceNpr', i.unit_price_npr,
           'quantity', i.quantity
         ) order by i.position)
         from order_items i
         where i.order_id = o.id
       ) as items
     from orders o
     where ($1::text is null or o.status = $1)
       and ($2::integer is null or o.id < $2)
     order by o.id desc
     limit $3`,
    [status ?? null, before ?? null, limit],
  );
  return rows;
}

/** What a customer may see about an order. Names and addresses are left out. */
export interface TrackedOrder extends PlacedOrder {
  status: OrderStatus;
  placedAt: Date;
  giftWrap: boolean;
  /** When the order last reached each status, where we know. */
  reachedAt: Partial<Record<OrderStatus, string>>;
  items: OrderLine[];
}

/** The phone number is returned apart from the order, for checking who is asking. */
export async function findOrderForTracking(
  db: Database,
  reference: string,
): Promise<{ order: TrackedOrder; phone: string } | undefined> {
  const { rows } = await db.query<TrackedOrder & { phone: string }>(
    `select
       o.phone, o.reference, o.status, o.created_at as "placedAt",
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
           'unitPriceNpr', i.unit_price_npr,
           'quantity', i.quantity
         ) order by i.position)
         from order_items i
         where i.order_id = o.id
       ) as items
     from orders o
     where o.reference = $1`,
    [reference],
  );
  if (!rows[0]) return undefined;
  const { phone, ...order } = rows[0];
  return { order, phone };
}

/** Records when the status changed. False when there is no such order. */
export async function updateOrderStatus(
  db: Database,
  id: number,
  status: OrderStatus,
): Promise<boolean> {
  const { rows } = await db.query(
    `with current as (
       select id, status from orders where id = $1 for update
     ), changed as (
       update orders set status = $2::text
       from current
       where orders.id = current.id and current.status <> $2::text
       returning orders.id
     ), recorded as (
       insert into order_status_changes (order_id, status)
       select id, $2::text from changed
     )
     select id from current`,
    [id, status],
  );
  return rows.length > 0;
}
