import type { Fragrance } from '../types/fragrance';
import { FRAGRANCE_FAMILIES, FULL_CATALOG } from './fragrances';
import { ingredientOf } from './ingredients';
import scents from './recommendations.json';
import type { PerfumePicks } from './scentMatching';

export interface Recommendation {
  fragrance: Fragrance;
  /** Why it was picked, such as "Shares oud and vetiver". */
  reason: string;
}

interface RecommendOptions {
  /** The notes the page shows for this perfume, so a reason never names one that is not there. */
  shownNotes: string[];
  isSoldOut: (fragrance: Fragrance) => boolean;
  count?: number;
}

const PICKS = scents as Record<string, PerfumePicks>;
const BY_ID = new Map(FULL_CATALOG.map((fragrance) => [fragrance.id, fragrance]));

/** Below this, the feeling row repeats perfumes from the notes row rather than look empty. */
const FEWEST = 3;

function familyReason(liked: Fragrance, other: Fragrance): string {
  const title = FRAGRANCE_FAMILIES.find(({ id }) => id === other.family)!.title;
  return liked.family === other.family ? `Also from the ${title} family` : `From the ${title} family`;
}

/** Perfumes with similar notes, and others with a similar feeling. */
export function recommendFor(
  liked: Fragrance,
  { shownNotes, isSoldOut, count = 4 }: RecommendOptions,
) {
  const { smellsLike, notes, feeling } = PICKS[liked.id] ?? { smellsLike: null, notes: [], feeling: [] };
  const available = <T extends { id: string }>(picks: T[]) =>
    picks.flatMap((pick) => {
      const fragrance = BY_ID.get(pick.id);
      return fragrance && !isSoldOut(fragrance) ? [{ ...pick, fragrance }] : [];
    });

  const shown = new Set(shownNotes.map(ingredientOf));
  const byNotes = available(notes)
    .slice(0, count)
    .map(({ fragrance, shares }): Recommendation => {
      const names = shares.filter((name) => shown.has(name)).slice(0, 2);
      return {
        fragrance,
        reason: names.length > 0 ? `Shares ${names.join(' and ')}` : familyReason(liked, fragrance),
      };
    });

  const used = new Set(byNotes.map(({ fragrance }) => fragrance.id));
  const alike = available(feeling);
  const fresh = alike.filter(({ id }) => !used.has(id)).slice(0, count);
  const repeats = alike.filter(({ id }) => used.has(id)).slice(0, Math.max(0, FEWEST - fresh.length));
  const byFeeling = [...fresh, ...repeats].map(
    ({ fragrance, scene }): Recommendation => ({ fragrance, reason: `Also brings to mind ${scene}` }),
  );

  return { smellsLike, byNotes, byFeeling };
}
