import data from './catalogue.json' with { type: 'json' };

export interface Size {
  id: string;
  label: string;
  priceNpr: number;
  isDecant: boolean;
}

export interface Perfume {
  id: string;
  name: string;
  sizes: Size[];
}

/** A box of decants the customer chooses, for one price. */
export interface ScentSet {
  id: string;
  name: string;
  picks: number;
  sizeId: string;
  sizeLabel: string;
  priceNpr: number;
  scents: { id: string; name: string }[];
}

export interface Tier {
  id: string;
  name: string;
  minPoints: number;
  pointValueNpr: number;
}

/** Something from the Points Bazaar, paid for with points alone. */
export interface Reward {
  id: string;
  name: string;
  pointsCost: number;
  /** The lowest tier that may redeem it, or null for everyone. */
  minTierId: string | null;
}

/** Something on the shelf that can be counted. */
export interface StockItem {
  itemId: string;
  sizeId: string;
  name: string;
  sizeLabel: string;
}

const perfumes = new Map<string, Perfume>(data.perfumes.map((perfume) => [perfume.id, perfume]));
const sets = new Map<string, ScentSet>(data.sets.map((set) => [set.id, set]));
const rewards = new Map<string, Reward>(data.rewards.map((reward) => [reward.id, reward]));
const atomizers = new Map(data.atomizers.map(({ id, label }) => [id, label]));

export const findPerfume = (id: string) => perfumes.get(id);
export const findSet = (id: string) => sets.get(id);
export const findReward = (id: string) => rewards.get(id);
export const findAtomizerLabel = (id: string) => atomizers.get(id);

/** The size every Points Bazaar reward is ordered in. */
export const REWARD_SIZE_ID = 'reward';

/** Lowest first. */
export const TIERS: readonly Tier[] = data.tiers;

export const STOCK_ITEMS: readonly StockItem[] = [
  ...data.perfumes.flatMap(({ id, name, sizes }) =>
    sizes.map((size) => ({ itemId: id, sizeId: size.id, name, sizeLabel: size.label })),
  ),
  ...data.sets.flatMap(({ name, sizeId, sizeLabel, scents }) =>
    scents.map((scent) => ({
      itemId: scent.id,
      sizeId,
      name: `${name}: ${scent.name}`,
      sizeLabel,
    })),
  ),
  ...data.rewards.map(({ id, name }) => ({
    itemId: id,
    sizeId: REWARD_SIZE_ID,
    name,
    sizeLabel: 'Reward',
  })),
];

export const findStockItem = (itemId: string, sizeId: string) =>
  STOCK_ITEMS.find((item) => item.itemId === itemId && item.sizeId === sizeId);
