import type { Fragrance, FragranceFamilyId } from '../types/fragrance';
import { FULL_CATALOG } from './fragrances';

export type Season = 'spring' | 'summer' | 'fall' | 'winter';
export type TimeOfDay = 'day' | 'night';
export type WearId = Season | TimeOfDay;
export type Gender = 'masculine' | 'feminine' | 'unisex';
export type Occasion = 'everyday' | 'office' | 'hanging-out' | 'date-night' | 'special-occasion';
export type Collection = 'niche' | 'designer' | 'middle-eastern' | 'in-house';

export const SEASONS: { id: Season; label: string }[] = [
  { id: 'spring', label: 'Spring' },
  { id: 'summer', label: 'Summer' },
  { id: 'fall', label: 'Fall' },
  { id: 'winter', label: 'Winter' },
];

export const TIMES: { id: TimeOfDay; label: string }[] = [
  { id: 'day', label: 'Day' },
  { id: 'night', label: 'Night' },
];

export const GENDERS: { id: Gender; label: string; short: string }[] = [
  { id: 'masculine', label: 'Masculine', short: 'Male' },
  { id: 'feminine', label: 'Feminine', short: 'Female' },
  { id: 'unisex', label: 'Unisex', short: 'Unisex' },
];

export const OCCASIONS: { id: Occasion; label: string }[] = [
  { id: 'everyday', label: 'Everyday' },
  { id: 'office', label: 'Office' },
  { id: 'hanging-out', label: 'Hanging Out' },
  { id: 'date-night', label: 'Date Night' },
  { id: 'special-occasion', label: 'Special Occasion' },
];

export const COLLECTIONS: { id: Collection; label: string }[] = [
  { id: 'niche', label: 'Niche' },
  { id: 'designer', label: 'Designer' },
  { id: 'middle-eastern', label: 'Middle Eastern' },
  { id: 'in-house', label: 'In House' },
];

export interface House {
  /** The brand as people write it, e.g. "Le Labo". */
  name: string;
  collection: Collection;
  origin: string;
  story: string;
}

/** Keyed by the brand exactly as it is written in fragrances.ts. */
const HOUSES: Record<string, House> = {
  'HERETIC PARFUM': {
    name: 'Heretic Parfum',
    collection: 'niche',
    origin: 'United States',
    story:
      'Heretic is a Los Angeles perfume house that works with natural, plant-derived materials, composing small batches that smell of the outdoors as much as of the atelier.',
  },
  'TOM FORD': {
    name: 'Tom Ford',
    collection: 'designer',
    origin: 'United States',
    story:
      'Tom Ford built his house on precise tailoring and sensual restraint. Its Private Blend line brings rare materials like oud, tobacco and leather to the fore.',
  },
  'LE LABO': {
    name: 'Le Labo',
    collection: 'niche',
    origin: 'United States',
    story:
      'Founded in New York in 2006, Le Labo blends each bottle by hand at the moment it is ordered, and labels it with the date and the name of its owner.',
  },
  AMOUAGE: {
    name: 'Amouage',
    collection: 'middle-eastern',
    origin: 'Oman',
    story:
      'Amouage was founded in Muscat in 1983 to revive the Arabian art of perfumery, and is known for frankincense, rose and resins used with great generosity.',
  },
  'THE HARMONIST': {
    name: 'The Harmonist',
    collection: 'niche',
    origin: 'France',
    story:
      'The Harmonist is a Paris house that arranges its perfumes around the elements of feng shui: wood, fire, earth, metal and water, each in a yin and a yang expression.',
  },
  'THAMEEN LONDON': {
    name: 'Thameen',
    collection: 'niche',
    origin: 'United Kingdom',
    story:
      'Thameen draws on the legends of the world’s great gemstones, translating their colour and history into rich, carefully finished London perfumes.',
  },
  'MAISON FRANCIS KURKDJIAN': {
    name: 'Maison Francis Kurkdjian',
    collection: 'niche',
    origin: 'France',
    story:
      'Perfumer Francis Kurkdjian founded his Paris maison in 2009, treating fragrance as a wardrobe: luminous, light-filled compositions made to be worn and layered.',
  },
  'PARFUMS DE MARLY': {
    name: 'Parfums de Marly',
    collection: 'niche',
    origin: 'France',
    story:
      'Parfums de Marly looks back to the 18th-century court of Louis XV and the equestrian splendour of the Château de Marly, reimagined for today.',
  },
  'MAISON MARGIELA': {
    name: 'Maison Margiela',
    collection: 'designer',
    origin: 'France',
    story:
      'The Replica collection from the Paris fashion house Maison Margiela recreates familiar places and moments, each label naming where and when the memory belongs.',
  },
  'KILIAN PARIS': {
    name: 'Kilian Paris',
    collection: 'niche',
    origin: 'France',
    story:
      'Kilian Hennessy, from the cognac family, founded his house in 2007, pairing fine materials with refillable bottles designed as objects to keep.',
  },
  VERSACE: {
    name: 'Versace',
    collection: 'designer',
    origin: 'Italy',
    story:
      'Founded in Milan by Gianni Versace, the house brings its bold Italian glamour to fragrances that are bright, polished and easy to wear.',
  },
  'MAISON CRIVELLI': {
    name: 'Maison Crivelli',
    collection: 'niche',
    origin: 'France',
    story:
      'Maison Crivelli is a Paris house built on sensory journeys: each perfume begins with a raw material and the unexpected contrast it was encountered with.',
  },
  'INITIO PARFUMS': {
    name: 'Initio',
    collection: 'niche',
    origin: 'France',
    story:
      'Initio Parfums Privés is a Paris house devoted to the magnetic power of scent, building its perfumes around raw materials chosen for their effect on the senses.',
  },
  BYREDO: {
    name: 'Byredo',
    collection: 'niche',
    origin: 'Sweden',
    story:
      'Ben Gorham founded Byredo in Stockholm in 2006, translating memories and places into clean, quietly evocative perfumes.',
  },
  GUCCI: {
    name: 'Gucci',
    collection: 'designer',
    origin: 'Italy',
    story:
      'Founded in Florence in 1921, Gucci brings its Italian craftsmanship and confident style to perfumes made to be noticed.',
  },
  DIOR: {
    name: 'Dior',
    collection: 'designer',
    origin: 'France',
    story:
      'Christian Dior launched Miss Dior in 1947, the same year as his first couture collection. Its perfumes still share the house’s romance with flowers.',
  },
};

const titleCase = (text: string) =>
  text.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_, gap: string, letter: string) => gap + letter.toUpperCase());

export function houseOf(fragrance: Fragrance): House {
  return (
    HOUSES[fragrance.brand] ?? {
      name: titleCase(fragrance.brand),
      collection: 'designer',
      origin: '—',
      story: `${titleCase(fragrance.brand)} is one of the houses in our curated collection.`,
    }
  );
}

/** When each family is at its best. Individual perfumes can override it below. */
const FAMILY_WEAR: Record<
  FragranceFamilyId,
  { seasons: Season[]; times: TimeOfDay[]; occasions: Occasion[] }
> = {
  citrus: { seasons: ['spring', 'summer'], times: ['day'], occasions: ['everyday', 'office', 'hanging-out'] },
  floral: { seasons: ['spring', 'summer'], times: ['day'], occasions: ['everyday', 'date-night', 'special-occasion'] },
  aromatic: { seasons: ['spring', 'fall'], times: ['day'], occasions: ['everyday', 'office', 'hanging-out'] },
  woody: { seasons: ['fall', 'winter'], times: ['day', 'night'], occasions: ['everyday', 'hanging-out', 'date-night'] },
  amber: { seasons: ['fall', 'winter'], times: ['night'], occasions: ['date-night', 'special-occasion'] },
};

const WEAR_OVERRIDES: Partial<Record<string, Partial<(typeof FAMILY_WEAR)[FragranceFamilyId]>>> = {
  'le-labo-santal-33': { seasons: ['spring', 'fall', 'winter'], occasions: ['everyday', 'office', 'hanging-out'] },
  'mfk-baccarat-rouge-540': { seasons: ['spring', 'fall', 'winter'], times: ['day', 'night'] },
  'pdm-layton': { seasons: ['fall', 'winter', 'spring'], times: ['day', 'night'], occasions: ['office', 'date-night', 'hanging-out'] },
  'margiela-by-the-fireplace': { times: ['night'], occasions: ['hanging-out', 'date-night'] },
};

export interface FragranceDetails {
  house: House;
  gender: Gender;
  seasons: Season[];
  times: TimeOfDay[];
  occasions: Occasion[];
}

const detailsCache = new Map<string, FragranceDetails>();

export function detailsOf(fragrance: Fragrance): FragranceDetails {
  const cached = detailsCache.get(fragrance.id);
  if (cached) return cached;
  const gender: Gender = fragrance.categories.includes('masculine')
    ? 'masculine'
    : fragrance.categories.includes('feminine')
      ? 'feminine'
      : 'unisex';
  const details = {
    house: houseOf(fragrance),
    gender,
    ...FAMILY_WEAR[fragrance.family],
    ...WEAR_OVERRIDES[fragrance.id],
  };
  detailsCache.set(fragrance.id, details);
  return details;
}

export const labelOf = <T extends string>(list: { id: T; label: string }[], id: T) =>
  list.find((item) => item.id === id)?.label ?? id;

/* ------------------------------------------------------------------ sizes */

export interface SizeOption {
  id: string;
  label: string;
  ml: number;
  priceNpr: number;
  kind: 'decant' | 'bottle';
}

export interface Atomizer {
  id: string;
  label: string;
  color: string;
}

/** What the shopper picked on the perfume page. */
export interface BagChoice {
  size: SizeOption;
  atomizer?: Atomizer;
  quantity: number;
}

export const ATOMIZERS: Atomizer[] = [
  { id: 'onyx', label: 'Onyx', color: '#17181B' },
  { id: 'midnight', label: 'Midnight blue', color: '#1C2A6E' },
  { id: 'blush', label: 'Blush', color: '#F1C6CD' },
];

const DECANT_ML = [3, 5, 10];
/** Decanting, vial and atomizer add to the cost of each millilitre. */
const DECANT_PREMIUM = 1.3;

const roundTo50 = (amount: number) => Math.ceil(amount / 50) * 50;

export function sizesOf(fragrance: Fragrance): SizeOption[] {
  const fullMl = Number.parseInt(fragrance.volume, 10) || 100;
  const perMl = fragrance.priceNpr / fullMl;
  return [
    ...DECANT_ML.filter((ml) => ml < fullMl).map<SizeOption>((ml) => ({
      id: `${ml}ml`,
      label: `${ml} ml`,
      ml,
      priceNpr: roundTo50(perMl * ml * DECANT_PREMIUM),
      kind: 'decant',
    })),
    {
      id: 'bottle',
      label: `${fullMl} ml`,
      ml: fullMl,
      priceNpr: fragrance.priceNpr,
      kind: 'bottle',
    },
  ];
}

export const fullBottleOf = (fragrance: Fragrance) => sizesOf(fragrance).at(-1)!;

/** One point for every Rs. 100 spent, as in the members programme. */
export const rewardPoints = (priceNpr: number) => Math.floor(priceNpr / 100);

/* ---------------------------------------------------------------- shop */

export type SortId = 'featured' | 'price-asc' | 'price-desc' | 'name';

export const SORTS: { id: SortId; label: string }[] = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'name', label: 'Name: A to Z' },
];

export interface ShopFilters {
  query: string;
  wear: WearId[];
  /** Null means the whole range. */
  price: [number, number] | null;
  genders: Gender[];
  occasions: Occasion[];
  brands: string[];
  notes: string[];
  collections: Collection[];
  savedOnly: boolean;
  sort: SortId;
}

/** How many perfumes the shop shows for a given set of filters. */
export interface ShopPaging {
  filters: ShopFilters;
  count: number;
}

export const EMPTY_FILTERS: ShopFilters = {
  query: '',
  wear: [],
  price: null,
  genders: [],
  occasions: [],
  brands: [],
  notes: [],
  collections: [],
  savedOnly: false,
  sort: 'featured',
};

export const PRICE_BOUNDS: [number, number] = [
  Math.floor(Math.min(...FULL_CATALOG.map((f) => f.priceNpr)) / 500) * 500,
  Math.ceil(Math.max(...FULL_CATALOG.map((f) => f.priceNpr)) / 500) * 500,
];

export const ALL_BRANDS = [...new Set(FULL_CATALOG.map((f) => houseOf(f).name))].sort();

const allNotesOf = (f: Fragrance) => [
  ...f.notes.map((n) => n.name),
  ...f.pyramid.top,
  ...f.pyramid.heart,
  ...f.pyramid.base,
];

export const ALL_NOTES = [...new Set(FULL_CATALOG.flatMap(allNotesOf))].sort();

/** For comparing text without regard to capitals or accents. */
export const norm = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const SEASON_IDS = new Set<WearId>(SEASONS.map((s) => s.id));

/** Within a group any choice matches; every group with a choice must match. */
export function matchesFilters(f: Fragrance, filters: ShopFilters, wishlist: string[]): boolean {
  const d = detailsOf(f);
  const wantSeasons = filters.wear.filter((w) => SEASON_IDS.has(w)) as Season[];
  const wantTimes = filters.wear.filter((w) => !SEASON_IDS.has(w)) as TimeOfDay[];
  const query = norm(filters.query);

  return (
    (!filters.savedOnly || wishlist.includes(f.id)) &&
    (query === '' ||
      norm(`${f.name} ${d.house.name} ${f.brand}`).includes(query) ||
      allNotesOf(f).some((n) => norm(n).includes(query))) &&
    (wantSeasons.length === 0 || wantSeasons.some((s) => d.seasons.includes(s))) &&
    (wantTimes.length === 0 || wantTimes.some((t) => d.times.includes(t))) &&
    (filters.price === null ||
      (f.priceNpr >= filters.price[0] && f.priceNpr <= filters.price[1])) &&
    (filters.genders.length === 0 || filters.genders.includes(d.gender)) &&
    (filters.occasions.length === 0 || filters.occasions.some((o) => d.occasions.includes(o))) &&
    (filters.brands.length === 0 ||
      filters.brands.some((b) => norm(d.house.name) === norm(b))) &&
    (filters.notes.length === 0 ||
      filters.notes.every((wanted) => allNotesOf(f).some((n) => norm(n).includes(norm(wanted))))) &&
    (filters.collections.length === 0 || filters.collections.includes(d.house.collection))
  );
}

export function sortFragrances(list: Fragrance[], sort: SortId): Fragrance[] {
  const sorted = [...list];
  switch (sort) {
    case 'price-asc':
      return sorted.sort((a, b) => a.priceNpr - b.priceNpr);
    case 'price-desc':
      return sorted.sort((a, b) => b.priceNpr - a.priceNpr);
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return sorted;
  }
}

/** Number of filter choices made, for the "Filters (3)" button. */
export function countActive(filters: ShopFilters): number {
  return (
    filters.wear.length +
    (filters.price ? 1 : 0) +
    filters.genders.length +
    filters.occasions.length +
    filters.brands.length +
    filters.notes.length +
    filters.collections.length +
    (filters.savedOnly ? 1 : 0) +
    (filters.query.trim() ? 1 : 0)
  );
}

/** Perfumes to suggest beside this one: same family first, then same house. */
export function similarTo(fragrance: Fragrance, count = 4): Fragrance[] {
  const others = FULL_CATALOG.filter((f) => f.id !== fragrance.id);
  const score = (f: Fragrance) =>
    (f.family === fragrance.family ? 2 : 0) + (f.brand === fragrance.brand ? 1 : 0);
  return others
    .map((f, idx) => ({ f, idx, s: score(f) }))
    .sort((a, b) => b.s - a.s || a.idx - b.idx)
    .slice(0, count)
    .map(({ f }) => f);
}
