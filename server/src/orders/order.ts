import { z } from 'zod';
import { findAtomizerLabel, findPerfume, findSet, type ScentSet } from '../catalogue.ts';
import { HttpError } from '../errors.ts';
import type { StockUse } from '../stock.ts';

export const ORDER_STATUSES = ['new', 'confirmed', 'dispatched', 'delivered', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

const text = (max: number) => z.string().trim().min(1).max(max);
/** Form fields left blank arrive as empty strings. */
const optional = <T extends z.ZodType>(schema: T) =>
  z
    .union([z.literal('').transform(() => undefined), schema])
    .optional();

export const placeOrderSchema = z.object({
  /** Made by the browser once per order, so a retry cannot order twice. */
  idempotencyKey: z.uuid(),
  customer: z.object({
    name: text(100),
    phone: z
      .string()
      .trim()
      .regex(/^\+?(?=(?:\D*\d){7})[\d\s-]{7,20}$/, 'Enter a phone number we can call.'),
    email: optional(z.email().max(254)),
    city: text(100),
    address: text(300),
  }),
  note: optional(text(500)),
  giftWrap: z.boolean(),
  items: z
    .array(
      z.object({
        perfumeId: z.string().max(100),
        sizeId: z.string().max(20),
        atomizerId: z.string().max(20).optional(),
        /** What to put in a set. */
        scents: z.array(z.string().max(100)).max(20).optional(),
        quantity: z.number().int().min(1).max(50),
      }),
    )
    .min(1)
    .max(50),
  /** Points to spend, with an earlier order number to show whose they are. */
  rewards: z
    .object({ reference: text(30), points: z.number().int().min(1).max(1_000_000) })
    .optional(),
  /** The total the customer saw. */
  expectedTotalNpr: z.number().int(),
});

export type PlaceOrder = z.infer<typeof placeOrderSchema>;

export interface OrderLine {
  perfumeId: string;
  perfumeName: string;
  sizeLabel: string;
  atomizerLabel: string | null;
  /** What is in it, for a set. */
  contents: string | null;
  unitPriceNpr: number;
  quantity: number;
}

type OrderItem = PlaceOrder['items'][number];

interface PricedItem {
  line: OrderLine;
  uses: StockUse[];
}

function priceSet(set: ScentSet, { sizeId, scents = [], quantity }: OrderItem): PricedItem {
  const chosen = scents.map((id) => set.scents.find((scent) => scent.id === id));
  if (sizeId !== 'set' || chosen.length !== set.picks || chosen.includes(undefined)) {
    throw new HttpError(400, `Choose ${set.picks} scents for ${set.name}.`);
  }
  const counts = set.scents
    .map(({ id, name }) => ({ id, name, count: scents.filter((scent) => scent === id).length }))
    .filter(({ count }) => count > 0);
  return {
    line: {
      perfumeId: set.id,
      perfumeName: set.name,
      sizeLabel: `${set.picks} × ${set.sizeLabel}`,
      atomizerLabel: null,
      contents: counts.map(({ name, count }) => (count > 1 ? `${name} × ${count}` : name)).join(', '),
      unitPriceNpr: set.priceNpr,
      quantity,
    },
    uses: counts.map(({ id, count }) => ({
      itemId: id,
      sizeId: set.sizeId,
      quantity: count * quantity,
    })),
  };
}

function priceItem(item: OrderItem): PricedItem {
  const set = findSet(item.perfumeId);
  if (set) return priceSet(set, item);

  const perfume = findPerfume(item.perfumeId);
  const size = perfume?.sizes.find(({ id }) => id === item.sizeId);
  if (!perfume || !size) {
    throw new HttpError(409, 'A perfume in your bag is no longer available. Please refresh the page.');
  }

  const atomizerLabel = item.atomizerId ? findAtomizerLabel(item.atomizerId) : undefined;
  if (size.isDecant ? !atomizerLabel : item.atomizerId) {
    throw new HttpError(400, `Choose a valid atomizer for ${perfume.name}.`);
  }

  return {
    line: {
      perfumeId: perfume.id,
      perfumeName: perfume.name,
      sizeLabel: size.label,
      atomizerLabel: atomizerLabel ?? null,
      contents: null,
      unitPriceNpr: size.priceNpr,
      quantity: item.quantity,
    },
    uses: [{ itemId: perfume.id, sizeId: size.id, quantity: item.quantity }],
  };
}

export interface PricedOrder {
  lines: OrderLine[];
  /** What it takes from the shelf. */
  uses: StockUse[];
  /** Before any reward points. */
  subtotalNpr: number;
}

/** Prices the order from our catalogue. Prices sent by the browser are never used. */
export function priceOrder(order: PlaceOrder): PricedOrder {
  const items = order.items.map(priceItem);
  return {
    lines: items.map(({ line }) => line),
    uses: items.flatMap(({ uses }) => uses),
    subtotalNpr: items.reduce((sum, { line }) => sum + line.unitPriceNpr * line.quantity, 0),
  };
}
