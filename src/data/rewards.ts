import { MEMBER_TIERS } from './fragrances';

/** Points can pay for up to this share of an order. The server applies the same limit. */
const MAX_SHARE = 0.5;

export interface Rewards {
  balance: number;
  tier: string;
  pointValueNpr: number;
  /** Null at the highest tier. */
  next: { tier: string; pointsNeeded: number } | null;
}

/**
 * The most points these rewards can take off this order, and what that saves.
 * Points already set aside for Points Bazaar rewards in the bag are not counted.
 */
export function bestUse(
  { balance, pointValueNpr }: Rewards,
  subtotalNpr: number,
  reservedPoints = 0,
) {
  const free = Math.max(0, balance - reservedPoints);
  const points = Math.min(free, Math.floor((subtotalNpr * MAX_SHARE) / pointValueNpr));
  return { points, discountNpr: Math.floor(points * pointValueNpr) };
}

export type RewardCategory = 'samples' | 'accessories' | 'experiences' | 'bottles';

/** Something in the Points Bazaar, paid for with points alone. */
export interface BazaarReward {
  id: string;
  name: string;
  /** Shown above the name, like a brand. */
  label: string;
  description: string;
  pointsCost: number;
  category: RewardCategory;
  image: string;
  /** The lowest tier that may redeem it. Open to everyone when missing. */
  minTierId?: string;
}

const image = (path: string) => `${import.meta.env.BASE_URL}images/${path}`;

export const REWARD_CATEGORIES: { id: RewardCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'Everything' },
  { id: 'samples', label: 'Samples' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'bottles', label: 'Bottles' },
  { id: 'experiences', label: 'Experiences' },
];

/** Keep in step with the server: run "npm run catalogue" after changing it. */
export const BAZAAR_REWARDS: BazaarReward[] = [
  {
    id: 'reward-discovery-vial',
    name: 'Discovery Vial',
    label: 'Points Bazaar',
    description: 'A 2 ml vial of the scent our team is wearing this month, chosen for you.',
    pointsCost: 150,
    category: 'samples',
    image: image('bottle-crystal-pink.webp'),
  },
  {
    id: 'reward-monogram-box',
    name: 'Monogram Gift Box',
    label: 'Points Bazaar',
    description: 'A rigid navy box with your initials pressed in gold, for any bottle in your order.',
    pointsCost: 250,
    category: 'accessories',
    image: image('figma/sprig.webp'),
  },
  {
    id: 'reward-travel-atomizer',
    name: 'Refillable Travel Atomizer',
    label: 'Points Bazaar',
    description: 'A 8 ml twist-up atomizer in brushed metal. Fill it from any bottle in seconds.',
    pointsCost: 350,
    category: 'accessories',
    image: image('bottle-azure.webp'),
  },
  {
    id: 'reward-sample-trio',
    name: 'Signature Sample Trio',
    label: 'Points Bazaar',
    description: 'Three 2 ml decants from one fragrance family of your choice. Tell us which when we call.',
    pointsCost: 450,
    category: 'samples',
    image: image('new-year-set.webp'),
  },
  {
    id: 'reward-signature-decant',
    name: 'HF Signature, 5 ml',
    label: 'Points Bazaar',
    description: 'Our own house scent in a 5 ml decant: Himalayan cedar, saffron and soft musk.',
    pointsCost: 600,
    category: 'bottles',
    image: image('figma/signature-bottle.webp'),
  },
  {
    id: 'reward-leather-case',
    name: 'Leather Decant Case',
    label: 'Points Bazaar',
    description: 'Holds five decants upright for travel. Hand-stitched in Patan.',
    pointsCost: 900,
    category: 'accessories',
    image: image('figma/sprig.webp'),
    minTierId: 'middle-note',
  },
  {
    id: 'reward-scent-consultation',
    name: 'Scent Wardrobe Session',
    label: 'Points Bazaar',
    description:
      'Forty-five minutes with our perfumer, in the Kathmandu studio or by video, and five samples to take home.',
    pointsCost: 1200,
    category: 'experiences',
    image: image('browsing_shop.webp'),
    minTierId: 'middle-note',
  },
  {
    id: 'reward-signature-bottle',
    name: 'HF Signature, 50 ml',
    label: 'Points Bazaar',
    description: 'The full bottle of our house scent, wrapped and ready to give or keep.',
    pointsCost: 4500,
    category: 'bottles',
    image: image('hf-signature-bottle.jpg'),
    minTierId: 'base-note',
  },
  {
    id: 'reward-salon-evening',
    name: 'Kathmandu Salon Evening',
    label: 'Points Bazaar',
    description:
      'A seat at our seasonal scent salon: a guided tasting of rare niche releases, with a guest of yours.',
    pointsCost: 6000,
    category: 'experiences',
    image: image('Product_Page.webp'),
    minTierId: 'sillage',
  },
];

export const findReward = (id: string) => BAZAAR_REWARDS.find((reward) => reward.id === id);

/** The tier needed for a reward, or null when anyone may redeem it. */
export const tierFor = (reward: BazaarReward) =>
  MEMBER_TIERS.find(({ id }) => id === reward.minTierId) ?? null;

/** Whether a member at this tier, by name, may redeem it. */
export function tierAllows(reward: BazaarReward, tierName: string | null): boolean {
  const needed = tierFor(reward);
  if (!needed) return true;
  const have = MEMBER_TIERS.findIndex(({ name }) => name === tierName);
  return have >= MEMBER_TIERS.indexOf(needed);
}

/** Points the rewards in this bag cost. */
export const rewardPointsIn = (items: { pointsCost?: number; quantity: number }[]) =>
  items.reduce((sum, { pointsCost = 0, quantity }) => sum + pointsCost * quantity, 0);
