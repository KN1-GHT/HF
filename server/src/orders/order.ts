import { z } from 'zod';
import {
  findAtomizerLabel,
  findPerfume,
  findReward,
  findSet,
  PREMIUM_BOX,
  REWARD_SIZE_ID,
  type Reward,
  type ScentSet,
} from '../catalogue.ts';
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
    city: text(100),
    address: text(300),
  }),
  note: optional(text(500)),
  /** From when gift wrap was free. The premium box is one of the items instead. */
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
  /** Points to take off the price as cashback. Points Bazaar rewards in the items cost more. */
  points: z.number().int().min(1).max(1_000_000).optional(),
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
  /** Bazaar points this line costs, for a Points Bazaar reward. */
  bazaarPoints: number;
}

/** Rewards cost nothing in rupees: the points for them are checked when the order is saved. */
function priceReward(reward: Reward, { sizeId, atomizerId, scents, quantity }: OrderItem): PricedItem {
  if (sizeId !== REWARD_SIZE_ID || atomizerId || scents) {
    throw new HttpError(400, `${reward.name} comes in one form only.`);
  }
  return {
    line: {
      perfumeId: reward.id,
      perfumeName: reward.name,
      sizeLabel: 'Reward',
      atomizerLabel: null,
      contents: `${reward.pointsCost * quantity} bazaar points`,
      unitPriceNpr: 0,
      quantity,
    },
    uses: [{ itemId: reward.id, sizeId: REWARD_SIZE_ID, quantity }],
    bazaarPoints: reward.pointsCost * quantity,
  };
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
    bazaarPoints: 0,
  };
}

/** One box holds the whole order, so there is never a second one to pay for. */
function pricePremiumBox({ sizeId, atomizerId, scents, quantity }: OrderItem): PricedItem {
  if (sizeId !== PREMIUM_BOX.sizeId || atomizerId || scents || quantity !== 1) {
    throw new HttpError(400, 'An order comes in one premium box.');
  }
  return {
    line: {
      perfumeId: PREMIUM_BOX.id,
      perfumeName: PREMIUM_BOX.name,
      sizeLabel: PREMIUM_BOX.sizeLabel,
      atomizerLabel: null,
      contents: null,
      unitPriceNpr: PREMIUM_BOX.priceNpr,
      quantity,
    },
    uses: [],
    bazaarPoints: 0,
  };
}

function priceItem(item: OrderItem): PricedItem {
  if (item.perfumeId === PREMIUM_BOX.id) return pricePremiumBox(item);
  const set = findSet(item.perfumeId);
  if (set) return priceSet(set, item);
  const reward = findReward(item.perfumeId);
  if (reward) return priceReward(reward, item);

  const perfume = findPerfume(item.perfumeId);
  const size = perfume?.sizes.find(({ id }) => id === item.sizeId);
  if (!perfume || !size) {
    throw new HttpError(409, 'A perfume in your cart is no longer available. Please refresh the page.');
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
    bazaarPoints: 0,
  };
}

export interface PricedOrder {
  lines: OrderLine[];
  /** What it takes from the shelf. */
  uses: StockUse[];
  /** Before any reward points. */
  subtotalNpr: number;
  /** What the Points Bazaar rewards in it cost, in bazaar points. */
  bazaarPoints: number;
}

/** Prices the order from our catalogue. Prices sent by the browser are never used. */
export function priceOrder(order: PlaceOrder): PricedOrder {
  const boxes = order.items.filter(({ perfumeId }) => perfumeId === PREMIUM_BOX.id).length;
  if (boxes > 1 || boxes === order.items.length) {
    throw new HttpError(400, 'The premium box comes with an order, one for each.');
  }
  const items = order.items.map(priceItem);
  return {
    lines: items.map(({ line }) => line),
    uses: items.flatMap(({ uses }) => uses),
    subtotalNpr: items.reduce((sum, { line }) => sum + line.unitPriceNpr * line.quantity, 0),
    bazaarPoints: items.reduce((sum, { bazaarPoints }) => sum + bazaarPoints, 0),
  };
}
