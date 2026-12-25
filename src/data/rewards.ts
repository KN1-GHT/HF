/** Points can pay for up to this share of an order. The server applies the same limit. */
const MAX_SHARE = 0.5;

export interface Rewards {
  balance: number;
  tier: string;
  pointValueNpr: number;
  /** Null at the highest tier. */
  next: { tier: string; pointsNeeded: number } | null;
}

/** The most points these rewards can take off this order, and what that saves. */
export function bestUse({ balance, pointValueNpr }: Rewards, subtotalNpr: number) {
  const points = Math.min(balance, Math.floor((subtotalNpr * MAX_SHARE) / pointValueNpr));
  return { points, discountNpr: Math.floor(points * pointValueNpr) };
}
