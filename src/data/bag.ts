import type { CartItem, Fragrance } from '../types/fragrance';
import type { TrackedOrder } from './api';
import { ATOMIZERS, sizesOf, type BagChoice } from './catalogDetails';
import { FULL_CATALOG } from './fragrances';
import { PREMIUM_BOX } from './premiumBox';
import { findReward, type BazaarReward } from './rewards';
import { NEW_YEAR_SET, type ScentSet } from './sets';

const BAG_KEY = 'hf:bag';
const WISHLIST_KEY = 'hf:wishlist';

/** What is saved for one line: choices only, so names and prices are always current. */
type SavedItem =
  | { perfumeId: string; sizeId: string; atomizerId?: string; quantity: number }
  | { setId: string; scents: string[]; quantity: number }
  | { rewardId: string; quantity: number };

/** Every reward is ordered in this one size. The server checks it. */
export const REWARD_SIZE_ID = 'reward';

export function perfumeItem(
  fragrance: Fragrance,
  { size, atomizer, quantity }: BagChoice,
): CartItem {
  return {
    key: `${fragrance.id}:${size.id}:${atomizer?.id ?? ''}`,
    product: fragrance,
    sizeId: size.id,
    sizeLabel: size.kind === 'decant' ? `${size.label} decant` : size.label,
    priceNpr: size.priceNpr,
    atomizer: atomizer && { id: atomizer.id, label: atomizer.label, color: atomizer.color },
    quantity,
  };
}

export function setItem(set: ScentSet, chosen: string[], quantity = 1): CartItem {
  const scents = [...chosen].sort();
  return {
    key: `${set.id}:${scents.join(',')}`,
    product: set,
    sizeId: 'set',
    sizeLabel: `${set.picks} × ${set.sizeLabel}`,
    priceNpr: set.priceNpr,
    scents,
    quantity,
  };
}

/** A Points Bazaar reward, which costs points instead of rupees. */
export function rewardItem(reward: BazaarReward, quantity = 1): CartItem {
  return {
    key: `${reward.id}:${REWARD_SIZE_ID}`,
    product: { id: reward.id, brand: reward.label, name: reward.name, image: reward.image },
    sizeId: REWARD_SIZE_ID,
    sizeLabel: 'Reward',
    priceNpr: 0,
    pointsCost: reward.pointsCost,
    quantity,
  };
}

/** The premium box, sent with an order as a line of its own. */
export function boxItem(): CartItem {
  const { id, brand, name, image, sizeId, sizeLabel, priceNpr } = PREMIUM_BOX;
  return {
    key: `${id}:${sizeId}`,
    product: { id, brand, name, image },
    sizeId,
    sizeLabel,
    priceNpr,
    quantity: 1,
  };
}

/** "Senja × 2, Inferno": what is in a set. */
export function describeScents(scents: string[]): string {
  return NEW_YEAR_SET.scents
    .map(({ id, name }) => ({ name, count: scents.filter((scent) => scent === id).length }))
    .filter(({ count }) => count > 0)
    .map(({ name, count }) => (count > 1 ? `${name} × ${count}` : name))
    .join(', ');
}

/** Adds an item, or more of it if the bag already has the same one. */
export function addItem(items: CartItem[], added: CartItem): CartItem[] {
  if (!items.some(({ key }) => key === added.key)) return [...items, added];
  return items.map((item) =>
    item.key === added.key ? { ...item, quantity: item.quantity + added.quantity } : item,
  );
}

function read(key: string): unknown[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return []; // Storage is blocked, or holds something we did not write.
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is full or blocked. The bag still works until the page closes.
  }
}

/** Null for anything we no longer sell. */
function restore(saved: SavedItem): CartItem | null {
  const { quantity } = saved;
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) return null;

  if ('rewardId' in saved) {
    const reward = findReward(saved.rewardId);
    return reward ? rewardItem(reward, quantity) : null;
  }

  if ('setId' in saved) {
    const isValid =
      saved.setId === NEW_YEAR_SET.id &&
      Array.isArray(saved.scents) &&
      saved.scents.length === NEW_YEAR_SET.picks &&
      saved.scents.every((id) => NEW_YEAR_SET.scents.some((scent) => scent.id === id));
    return isValid ? setItem(NEW_YEAR_SET, saved.scents, quantity) : null;
  }

  const fragrance = FULL_CATALOG.find(({ id }) => id === saved.perfumeId);
  const size = fragrance && sizesOf(fragrance).find(({ id }) => id === saved.sizeId);
  const atomizer = ATOMIZERS.find(({ id }) => id === saved.atomizerId);
  if (!fragrance || !size || (size.kind === 'decant') !== Boolean(atomizer)) return null;
  return perfumeItem(fragrance, { size, atomizer, quantity });
}

/** The scents in a set, from how `describeScents` wrote them on the order. */
const readScents = (contents: string) =>
  contents.split(', ').flatMap((part) => {
    const [, name, count] = /^(.+?)(?: × (\d+))?$/.exec(part) ?? [];
    const scent = NEW_YEAR_SET.scents.find((option) => option.name === name);
    return Array<string>(Number(count ?? 1)).fill(scent?.id ?? '');
  });

/**
 * What to put in the cart to buy a past order again, at today's prices, and the
 * names of what is no longer sold. Leaves out rewards and the premium box, which
 * are chosen at checkout.
 */
export function itemsToReorder(order: TrackedOrder): { items: CartItem[]; gone: string[] } {
  const items: CartItem[] = [];
  const gone: string[] = [];
  for (const line of order.items) {
    const { perfumeId, quantity } = line;
    if (perfumeId === PREMIUM_BOX.id || line.sizeLabel === 'Reward') continue;
    const fragrance = FULL_CATALOG.find(({ id }) => id === perfumeId);
    const item = restore(
      line.contents
        ? { setId: perfumeId, scents: readScents(line.contents), quantity }
        : {
            perfumeId,
            // Orders keep the wording of what was bought, not our ids.
            sizeId:
              (fragrance && sizesOf(fragrance).find(({ label }) => label === line.sizeLabel)?.id) ?? '',
            atomizerId: ATOMIZERS.find(({ label }) => label === line.atomizerLabel)?.id,
            quantity,
          },
    );
    if (item) items.push(item);
    else gone.push(line.perfumeName);
  }
  return { items, gone };
}

export const loadBag = (): CartItem[] =>
  read(BAG_KEY)
    .map((saved) => (typeof saved === 'object' && saved ? restore(saved as SavedItem) : null))
    .filter((item) => item !== null);

export const saveBag = (items: CartItem[]) =>
  write(
    BAG_KEY,
    items.map(({ product, sizeId, atomizer, scents, pointsCost, quantity }): SavedItem =>
      pointsCost !== undefined
        ? { rewardId: product.id, quantity }
        : scents
          ? { setId: product.id, scents, quantity }
          : { perfumeId: product.id, sizeId, atomizerId: atomizer?.id, quantity },
    ),
  );

export const loadWishlist = (): string[] =>
  FULL_CATALOG.map(({ id }) => id).filter((id) => read(WISHLIST_KEY).includes(id));

export const saveWishlist = (ids: string[]) => write(WISHLIST_KEY, ids);
