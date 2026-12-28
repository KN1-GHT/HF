import { POINT_RATES } from './catalogue.ts';
import type { Queryable } from './db.ts';
import { HttpError } from './errors.ts';

/** Points can pay for up to this share of an order. */
const MAX_SHARE = 0.5;

const { earnedPer100Npr, bazaarPer100Npr, cashbackNpr } = POINT_RATES;

export interface Rewards {
  /** Points that can be spent now. */
  balance: number;
  /** What each point takes off an order as cashback. */
  pointValueNpr: number;
}

export const pointsEarnedBy = (totalNpr: number) => Math.floor((totalNpr * earnedPer100Npr) / 100);

/** The points taken from a balance to pay for this many bazaar points. */
export const fromBazaarPoints = (bazaarPoints: number) =>
  Math.ceil((bazaarPoints * earnedPer100Npr) / bazaarPer100Npr);

/**
 * Worked out from the orders themselves, so it cannot drift from them. Points
 * count once an order is delivered, and return if the order they paid for is
 * cancelled.
 */
export async function findRewards(db: Queryable, customerId: number): Promise<Rewards> {
  const { rows } = await db.query<{ earned: number; spent: number }>(
    `select
       coalesce(sum(total_npr::bigint * $2::integer / 100) filter (where status = 'delivered'), 0)::integer as earned,
       coalesce(sum(points_spent) filter (where status <> 'cancelled'), 0)::integer as spent
     from orders
     where customer_id = $1`,
    [customerId, earnedPer100Npr],
  );
  const { earned, spent } = rows[0]!;
  return { balance: Math.max(0, earned - spent), pointValueNpr: cashbackNpr };
}

export interface Redemption {
  /** Points to take off the price as cashback. */
  points: number;
  /** What the Points Bazaar rewards in the order cost, in bazaar points. */
  bazaarPoints: number;
  subtotalNpr: number;
}

/** What spending these points comes to, after checking that the customer has them. */
export async function redeemPoints(
  tx: Queryable,
  customerId: number,
  { points, bazaarPoints, subtotalNpr }: Redemption,
): Promise<{ discountNpr: number; pointsSpent: number }> {
  const { balance } = await findRewards(tx, customerId);
  const forRewards = fromBazaarPoints(bazaarPoints);
  if (forRewards > balance) {
    throw new HttpError(409, 'You do not have enough points for the rewards in your cart.');
  }
  const most = Math.floor((subtotalNpr * MAX_SHARE) / cashbackNpr);
  if (points > Math.min(balance - forRewards, most)) {
    throw new HttpError(409, 'Your points have changed. Please check your total and try again.');
  }
  return { discountNpr: Math.floor(points * cashbackNpr), pointsSpent: points + forRewards };
}
