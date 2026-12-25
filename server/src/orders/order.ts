import { z } from 'zod';
import { findAtomizerLabel, findPerfume } from '../catalogue.ts';
import { HttpError } from '../errors.ts';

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
      .regex(/^\+?[\d\s-]{7,20}$/, 'Enter a phone number we can call.'),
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
        quantity: z.number().int().min(1).max(50),
      }),
    )
    .min(1)
    .max(50),
  /** The total the customer saw. */
  expectedTotalNpr: z.number().int(),
});

export type PlaceOrder = z.infer<typeof placeOrderSchema>;

export interface OrderLine {
  perfumeId: string;
  perfumeName: string;
  sizeLabel: string;
  atomizerLabel: string | null;
  unitPriceNpr: number;
  quantity: number;
}

function priceItem(item: PlaceOrder['items'][number]): OrderLine {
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
    perfumeId: perfume.id,
    perfumeName: perfume.name,
    sizeLabel: size.label,
    atomizerLabel: atomizerLabel ?? null,
    unitPriceNpr: size.priceNpr,
    quantity: item.quantity,
  };
}

/** Prices the order from our catalogue. Prices sent by the browser are never used. */
export function priceOrder(order: PlaceOrder): { lines: OrderLine[]; totalNpr: number } {
  const lines = order.items.map(priceItem);
  const totalNpr = lines.reduce((sum, line) => sum + line.unitPriceNpr * line.quantity, 0);
  if (totalNpr !== order.expectedTotalNpr) {
    throw new HttpError(409, 'Our prices have changed. Please refresh the page and check your bag.');
  }
  return { lines, totalNpr };
}
