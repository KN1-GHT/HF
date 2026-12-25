import { useSyncExternalStore } from 'react';
import { fetchLowStock } from '../data/api';
import { NEW_YEAR_SET } from '../data/sets';
import type { CartItem } from '../types/fragrance';

/** How many are left, by "item/size". Only sizes that are nearly gone are listed. */
export type LowStock = Readonly<Record<string, number>>;

let lowStock: LowStock = {};
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Asks the shop again. If it does not answer, everything stays on sale: the server has the last word. */
export function refreshStock() {
  fetchLowStock()
    .then((next) => {
      lowStock = next;
      for (const listener of listeners) listener();
    })
    .catch(() => {});
}

export const useLowStock = () => useSyncExternalStore(subscribe, () => lowStock);

/** Infinity when there is plenty. */
export const leftOf = (stock: LowStock, itemId: string, sizeId: string) =>
  stock[`${itemId}/${sizeId}`] ?? Infinity;

/** What one of this bag item takes from the shelf, by "item/size". */
function usesOf({ product, sizeId, scents }: CartItem): string[] {
  return scents
    ? scents.map((id) => `${id}/${NEW_YEAR_SET.sizeId}`)
    : [`${product.id}/${sizeId}`];
}

/** Whether the shelf still has everything in this bag. */
export function hasStockFor(stock: LowStock, items: CartItem[]): boolean {
  const needed = new Map<string, number>();
  for (const item of items) {
    for (const use of usesOf(item)) needed.set(use, (needed.get(use) ?? 0) + item.quantity);
  }
  return [...needed].every(([use, count]) => count <= (stock[use] ?? Infinity));
}
