import { Router } from 'express';
import { TIERS } from './catalogue.ts';
import type { Database, Queryable } from './db.ts';
import { HttpError } from './errors.ts';
import { normalizeReference, subscriberNumber, trackOrderSchema } from './orders/tracking.ts';

export const NPR_PER_POINT = 100;
/** Points can pay for up to this share of an order. */
const MAX_SHARE = 0.5;

export interface Rewards {
  /** Points that can be spent now. */
  balance: number;
  tier: string;
  /** What each point takes off an order. */
  pointValueNpr: number;
  /** Null at the highest tier. */
  next: { tier: string; pointsNeeded: number } | null;
}

export const pointsEarnedBy = (totalNpr: number) => Math.floor(totalNpr / NPR_PER_POINT);

export function describeRewards(earned: number, spent: number): Rewards {
  const tier = TIERS.findLast(({ minPoints }) => earned >= minPoints)!;
  const next = TIERS[TIERS.indexOf(tier) + 1];
  return {
    balance: Math.max(0, earned - spent),
    tier: tier.name,
    pointValueNpr: tier.pointValueNpr,
    next: next ? { tier: next.name, pointsNeeded: next.minPoints - earned } : null,
  };
}

/**
 * Worked out from the orders themselves, so it cannot drift from them. Points
 * count once an order is delivered, and return if the order they paid for is
 * cancelled.
 */
export async function findRewards(db: Queryable, phoneKey: string): Promise<Rewards> {
  const { rows } = await db.query<{ earned: number; spent: number }>(
    `select
       coalesce(sum(total_npr / $2::integer) filter (where status = 'delivered'), 0)::integer as earned,
       coalesce(sum(points_spent) filter (where status <> 'cancelled'), 0)::integer as spent
     from orders
     where phone_key = $1`,
    [phoneKey, NPR_PER_POINT],
  );
  return describeRewards(rows[0]!.earned, rows[0]!.spent);
}

/** An earlier order number proves that the phone number is the customer's own. */
async function ownsOrder(db: Queryable, reference: string, phoneKey: string): Promise<boolean> {
  if (phoneKey === '') return false;
  const { rows } = await db.query(
    `select id from orders
     where reference = $1 and phone_key = $2 and status <> 'cancelled'`,
    [normalizeReference(reference), phoneKey],
  );
  return rows.length > 0;
}

const notFound = () =>
  new HttpError(404, 'No order matches that order number and phone. Please check both.');

/** The discount for spending these points, after checking that the customer may. */
export async function redeemPoints(
  tx: Queryable,
  { reference, points }: { reference: string; points: number },
  phoneKey: string,
  subtotalNpr: number,
): Promise<number> {
  if (!(await ownsOrder(tx, reference, phoneKey))) throw notFound();
  const { balance, pointValueNpr } = await findRewards(tx, phoneKey);
  const most = Math.floor((subtotalNpr * MAX_SHARE) / pointValueNpr);
  if (points > Math.min(balance, most)) {
    throw new HttpError(409, 'Your points have changed. Please apply them again.');
  }
  return Math.floor(points * pointValueNpr);
}

export function rewardRoutes(db: Database) {
  const router = Router();

  router.post('/', async (req, res) => {
    const { reference, phone } = trackOrderSchema.parse(req.body);
    const phoneKey = subscriberNumber(phone);
    if (!(await ownsOrder(db, reference, phoneKey))) throw notFound();
    res.set('Cache-Control', 'no-store').json(await findRewards(db, phoneKey));
  });

  return router;
}
