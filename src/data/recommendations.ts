import type { Fragrance } from '../types/fragrance';
import { detailsOf } from './catalogDetails';
import { FAMILY_DETAILS } from './families';
import { FRAGRANCE_FAMILIES, FULL_CATALOG } from './fragrances';

export interface Recommendation {
  fragrance: Fragrance;
  /** Why it was picked, such as "Shares oud and vetiver". */
  reason: string;
}

/** One name for each ingredient, however a perfume words it: "Smoked Oud" and "Agarwood" are both oud. */
const INGREDIENTS: [string, RegExp][] = [
  ['oud', /\b(oud|agarwood)\b/],
  ['sandalwood', /\bsandalwood\b/],
  ['cedar', /\bcedar\b/],
  ['vetiver', /\bvetiver\b/],
  ['patchouli', /\bpatchouli\b/],
  ['ambergris', /\b(ambergris|ambrox)\b/],
  ['amber', /\bamber(wood)?\b/],
  ['vanilla', /\bvanilla\b/],
  ['tonka bean', /\btonka\b/],
  ['incense', /\b(incense|frankincense|olibanum)\b/],
  ['benzoin', /\bbenzoin\b/],
  ['leather', /\bleather\b/],
  ['musk', /\bmusk\b/],
  ['fir', /\bfir\b/],
  ['pine', /\bpine\b/],
  ['juniper', /\bjuniper\b/],
  ['neroli', /\bneroli\b/],
  ['bergamot', /\bbergamot\b/],
  ['lemon', /\blemon\b/],
  ['rose', /\brose\b/],
  ['jasmine', /\bjasmine\b/],
  ['iris', /\b(iris|orris)\b/],
  ['violet', /\bviolet\b(?! leaf)/],
  ['lilac', /\blilac\b/],
  ['lavender', /\blavender\b/],
  ['pepper', /\bpepper\b/],
  ['pimento', /\bpimento\b/],
  ['clove', /\bclove\b/],
  ['saffron', /\bsaffron\b/],
  ['thyme', /\bthyme\b/],
];

function ingredientOf(noteName: string): string {
  const lower = noteName.toLowerCase();
  return INGREDIENTS.find(([, pattern]) => pattern.test(lower))?.[0] ?? lower;
}

/** The base stays on the skin longest, so it says the most about a perfume. */
const TIER_WEIGHT = { top: 0.7, heart: 1, base: 1.2 };
/** The notes shown on the card are the ones a perfume is known for. */
const SIGNATURE_WEIGHT = 1;

/** How strongly each ingredient shows in a perfume. */
function ingredientsOf({ notes, pyramid }: Fragrance): Map<string, number> {
  const weights = new Map<string, number>();
  const raise = (name: string, weight: number) => {
    const ingredient = ingredientOf(name);
    weights.set(ingredient, Math.max(weights.get(ingredient) ?? 0, weight));
  };
  for (const tier of ['top', 'heart', 'base'] as const) {
    for (const name of pyramid[tier]) raise(name, TIER_WEIGHT[tier]);
  }
  for (const ingredient of new Set(notes.map(({ name }) => ingredientOf(name)))) {
    weights.set(ingredient, (weights.get(ingredient) ?? 0) + SIGNATURE_WEIGHT);
  }
  return weights;
}

/** The same, with rare ingredients counting for more: sharing lilac says more than sharing cedar. */
const PROFILES = (() => {
  const all = new Map(FULL_CATALOG.map((f) => [f.id, ingredientsOf(f)]));
  const usedBy = new Map<string, number>();
  for (const weights of all.values()) {
    for (const name of weights.keys()) usedBy.set(name, (usedBy.get(name) ?? 0) + 1);
  }
  for (const weights of all.values()) {
    for (const [name, weight] of weights) {
      weights.set(name, weight * Math.log(1 + FULL_CATALOG.length / usedBy.get(name)!));
    }
  }
  return all;
})();

const lengthOf = (weights: Map<string, number>) => Math.hypot(...weights.values());

/** How much two lists have in common, from 0 to 1. */
const overlap = <T>(a: T[], b: T[]) =>
  a.filter((item) => b.includes(item)).length / new Set([...a, ...b]).size;

function compare(liked: Fragrance, other: Fragrance) {
  const a = PROFILES.get(liked.id)!;
  const b = PROFILES.get(other.id)!;
  const shared = [...a]
    .filter(([name]) => b.has(name))
    .map(([name, weight]) => ({ name, value: weight * b.get(name)! }))
    .sort((x, y) => y.value - x.value);
  const notes = shared.reduce((sum, { value }) => sum + value, 0) / (lengthOf(a) * lengthOf(b));

  const family =
    liked.family === other.family
      ? 0.25
      : FAMILY_DETAILS[liked.family].pairsWith.includes(other.family)
        ? 0.1
        : 0;

  const mine = detailsOf(liked);
  const theirs = detailsOf(other);
  const gender =
    mine.gender === theirs.gender
      ? 0.05
      : mine.gender === 'unisex' || theirs.gender === 'unisex'
        ? 0
        : -0.2;
  const wear =
    0.1 * overlap([...mine.seasons, ...mine.times], [...theirs.seasons, ...theirs.times]);

  return { score: notes + family + gender + wear, shared: shared.map(({ name }) => name) };
}

function reasonFor(liked: Fragrance, other: Fragrance, shared: string[]): string {
  if (shared.length > 0) return `Shares ${shared.slice(0, 2).join(' and ')}`;
  const title = FRAGRANCE_FAMILIES.find(({ id }) => id === other.family)!.title;
  return liked.family === other.family ? `Also from the ${title} family` : `From the ${title} family`;
}

interface RecommendOptions {
  /** The notes the page shows for this perfume, so a reason never names one that is not there. */
  shownNotes: string[];
  isSoldOut: (fragrance: Fragrance) => boolean;
  count?: number;
}

/** The perfumes that smell most like this one, closest first. */
export function recommendFor(
  liked: Fragrance,
  { shownNotes, isSoldOut, count = 4 }: RecommendOptions,
): Recommendation[] {
  const shown = new Set(shownNotes.map(ingredientOf));
  return FULL_CATALOG.filter((other) => other.id !== liked.id && !isSoldOut(other))
    .map((other) => ({ other, ...compare(liked, other) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map(({ other, shared }) => ({
      fragrance: other,
      reason: reasonFor(liked, other, shared.filter((name) => shown.has(name))),
    }));
}
