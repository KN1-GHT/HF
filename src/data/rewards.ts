/**
 * How points are earned and spent. Keep in step with the server: run
 * "npm run catalogue" after changing it.
 */
export const POINT_RATES = {
  /** Points earned for every Rs. 100 of an order. */
  earnedPer100Npr: 7,
  /** What the same Rs. 100 is worth in the Points Bazaar, in bazaar points. */
  bazaarPer100Npr: 10,
  /** What one point takes off an order as cashback. */
  cashbackNpr: 1,
};

/** Points can pay for up to this share of an order. The server applies the same limit. */
const MAX_SHARE = 0.5;

export interface Rewards {
  balance: number;
  pointValueNpr: number;
}

export const pointsEarnedBy = (totalNpr: number) =>
  Math.floor((totalNpr * POINT_RATES.earnedPer100Npr) / 100);

export const formatPoints = (points: number, more = '') =>
  `${points.toLocaleString('en-NP')} ${more}${points === 1 ? 'point' : 'points'}`;

/** What these points are worth in the Points Bazaar, where they go further. */
export const toBazaarPoints = (points: number) =>
  Math.floor((points * POINT_RATES.bazaarPer100Npr) / POINT_RATES.earnedPer100Npr);

/** The points taken from a balance to pay for this many bazaar points. */
export const fromBazaarPoints = (bazaarPoints: number) =>
  Math.ceil((bazaarPoints * POINT_RATES.earnedPer100Npr) / POINT_RATES.bazaarPer100Npr);

/**
 * The most points these rewards can take off this order as cashback, and what
 * that saves. Points needed for Points Bazaar rewards in the bag are left out.
 */
export function bestUse(
  { balance, pointValueNpr }: Rewards,
  subtotalNpr: number,
  reservedBazaarPoints = 0,
) {
  const free = Math.max(0, balance - fromBazaarPoints(reservedBazaarPoints));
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
  /** In bazaar points. */
  pointsCost: number;
  category: RewardCategory;
  image: string;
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
  },
  {
    id: 'reward-signature-bottle',
    name: 'HF Signature, 50 ml',
    label: 'Points Bazaar',
    description: 'The full bottle of our house scent, wrapped and ready to give or keep.',
    pointsCost: 4500,
    category: 'bottles',
    image: image('hf-signature-bottle.jpg'),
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
  },
];

export const findReward = (id: string) => BAZAAR_REWARDS.find((reward) => reward.id === id);

/** What the rewards in this bag cost, in bazaar points. */
export const rewardPointsIn = (items: { pointsCost?: number; quantity: number }[]) =>
  items.reduce((sum, { pointsCost = 0, quantity }) => sum + pointsCost * quantity, 0);
