import { Router } from 'express';
import { findStockItem, STOCK_ITEMS, type StockItem } from './catalogue.ts';
import type { Database, Queryable } from './db.ts';
import { HttpError } from './errors.ts';

/** The website is only told about sizes that are this close to running out. */
const LOW_STOCK = 5;

export interface StockUse {
  itemId: string;
  sizeId: string;
  quantity: number;
}

/** Adds up repeats, in a fixed order so that two orders cannot block each other. */
export function combineUses(uses: StockUse[]): StockUse[] {
  const totals = new Map<string, StockUse>();
  for (const use of uses) {
    const key = `${use.itemId}/${use.sizeId}`;
    totals.set(key, { ...use, quantity: use.quantity + (totals.get(key)?.quantity ?? 0) });
  }
  return [...totals.keys()].sort().map((key) => totals.get(key)!);
}

/**
 * Takes what an order needs off the shelf, or refuses the order if there is not
 * enough. Returns the part that is counted, for `recordStock`.
 */
export async function takeStock(tx: Queryable, uses: StockUse[]): Promise<StockUse[]> {
  const taken: StockUse[] = [];
  for (const use of combineUses(uses)) {
    const { rows } = await tx.query<{ quantity: number }>(
      'select quantity from stock where item_id = $1 and size_id = $2 for update',
      [use.itemId, use.sizeId],
    );
    const left = rows[0]?.quantity;
    if (left === undefined) continue;
    if (left < use.quantity) {
      const item = findStockItem(use.itemId, use.sizeId);
      const name = item ? `${item.name} (${item.sizeLabel})` : 'An item in this order';
      throw new HttpError(
        409,
        left === 0 ? `${name} is sold out.` : `Only ${left} left of ${name}.`,
      );
    }
    await tx.query('update stock set quantity = quantity - $3 where item_id = $1 and size_id = $2', [
      use.itemId,
      use.sizeId,
      use.quantity,
    ]);
    taken.push(use);
  }
  return taken;
}

export async function recordStock(tx: Queryable, orderId: number, taken: StockUse[]) {
  for (const { itemId, sizeId, quantity } of taken) {
    await tx.query(
      'insert into order_stock (order_id, item_id, size_id, quantity) values ($1, $2, $3, $4)',
      [orderId, itemId, sizeId, quantity],
    );
  }
}

/** Puts back what a cancelled order had taken. */
export const returnStock = (tx: Queryable, orderId: number) =>
  tx.query(
    `update stock set quantity = stock.quantity + used.quantity
     from order_stock used
     where used.order_id = $1 and stock.item_id = used.item_id and stock.size_id = used.size_id`,
    [orderId],
  );

/** Takes the same things again when an order is no longer cancelled. */
export async function retakeStock(tx: Queryable, orderId: number) {
  const { rows } = await tx.query<StockUse>(
    `select item_id as "itemId", size_id as "sizeId", quantity
     from order_stock where order_id = $1`,
    [orderId],
  );
  await takeStock(tx, rows);
}

export type StockLevel = StockItem & {
  /** Null when the shop does not count it. */
  quantity: number | null;
};

export async function listStock(db: Database): Promise<StockLevel[]> {
  const { rows } = await db.query<StockUse>(
    'select item_id as "itemId", size_id as "sizeId", quantity from stock',
  );
  const counted = new Map(rows.map((row) => [`${row.itemId}/${row.sizeId}`, row.quantity]));
  return STOCK_ITEMS.map((item) => ({
    ...item,
    quantity: counted.get(`${item.itemId}/${item.sizeId}`) ?? null,
  }));
}

/** Null stops counting it. */
export async function setStock(
  db: Database,
  { itemId, sizeId, quantity }: { itemId: string; sizeId: string; quantity: number | null },
) {
  if (quantity === null) {
    await db.query('delete from stock where item_id = $1 and size_id = $2', [itemId, sizeId]);
    return;
  }
  await db.query(
    `insert into stock (item_id, size_id, quantity) values ($1, $2, $3)
     on conflict (item_id, size_id) do update set quantity = excluded.quantity`,
    [itemId, sizeId, quantity],
  );
}

export function stockRoutes(db: Database) {
  const router = Router();

  router.get('/', async (_req, res) => {
    const { rows } = await db.query<StockUse>(
      `select item_id as "itemId", size_id as "sizeId", quantity
       from stock where quantity <= $1`,
      [LOW_STOCK],
    );
    const left = rows.map(({ itemId, sizeId, quantity }) => [`${itemId}/${sizeId}`, quantity]);
    res.set('Cache-Control', 'no-cache').json({ left: Object.fromEntries(left) });
  });

  return router;
}
