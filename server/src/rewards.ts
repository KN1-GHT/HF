import { TIERS } from './catalogue.ts';
import type { Queryable } from './db.ts';
import { HttpError } from './errors.ts';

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
export async function findRewards(db: Queryable, customerId: number): Promise<Rewards> {
  const { rows } = await db.query<{ earned: number; spent: number }>(
    `select
       coalesce(sum(total_npr / $2::integer) filter (where status = 'delivered'), 0)::integer as earned,
       coalesce(sum(points_spent) filter (where status <> 'cancelled'), 0)::integer as spent
     from orders
     where customer_id = $1`,
    [customerId, NPR_PER_POINT],
  );
  return describeRewards(rows[0]!.earned, rows[0]!.spent);
}

export interface Redemption {
  /** Points to take off the price. */
  points: number;
  /** Points for Points Bazaar rewards in the order. */
  rewardPoints: number;
  /** Tiers, by id, that those rewards need. */
  rewardTiers: string[];
  subtotalNpr: number;
}

/**
 * The discount for spending these points, after checking that the customer has
 * them, and has the tier for every reward they chose.
 */
export async function redeemPoints(
  tx: Queryable,
  customerId: number,
  { points, rewardPoints, rewardTiers, subtotalNpr }: Redemption,
): Promise<number> {
  const { balance, tier, pointValueNpr } = await findRewards(tx, customerId);
  const reached = TIERS.findIndex(({ name }) => name === tier);
  if (rewardTiers.some((id) => TIERS.findIndex((t) => t.id === id) > reached)) {
    throw new HttpError(403, 'A reward in your bag needs a higher tier. Please remove it.');
  }
  if (rewardPoints > balance) {
    throw new HttpError(409, 'You do not have enough points for the rewards in your bag.');
  }
  const most = Math.floor((subtotalNpr * MAX_SHARE) / pointValueNpr);
  if (points > Math.min(balance - rewardPoints, most)) {
    throw new HttpError(409, 'Your points have changed. Please check your total and try again.');
  }
  return Math.floor(points * pointValueNpr);
}
