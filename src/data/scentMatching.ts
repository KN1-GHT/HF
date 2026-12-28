/**
 * Compares perfumes by their notes and by how they feel. Only the build runs this
 * (scripts/build-scents.ts). The site gets the finished picks from recommendations.json.
 */
import type { Fragrance } from '../types/fragrance';
import { detailsOf, norm } from './catalogDetails';
import { FAMILY_DETAILS } from './families';
import { IMPRESSIONS, SCENE_NOTES, SCENES, type SceneId } from './feelings';
import { FULL_CATALOG } from './fragrances';
import { ingredientOf } from './ingredients';

export type LibraryNotes = Fragrance['pyramid'] & {
  /** Notes published without saying whether they are top, heart or base. */
  other?: string[];
};

export interface LibraryPerfume {
  id: string;
  name: string;
  house: string;
  /** Where the notes come from. */
  source: 'shop' | 'scento';
  notes: LibraryNotes;
  /** Plain words for the smell, strongest first. */
  smells: string[];
  description: string;
  /** What it brings to mind, strongest first. */
  feelsLike: string[];
  mood: string;
  /** What the source also knows, where it does. */
  year?: number;
  perfumers?: string[];
  concentration?: string;
  seasons?: string[];
  timesOfDay?: string[];
}

export type SourcePerfume = Omit<LibraryPerfume, 'source' | 'feelsLike' | 'mood'>;

export interface PerfumePicks {
  smellsLike: string | null;
  /** Closest first. `shares` lists the ingredients in common, most telling first. */
  notes: { id: string; shares: string[] }[];
  /** Closest first. `scene` is what both perfumes bring to mind. */
  feeling: { id: string; scene: string }[];
}

type Weights = Map<string, number>;

/** The base stays on the skin longest, so it says the most about a perfume. */
const TIER_WEIGHT = { top: 0.7, heart: 1, base: 1.2, other: 1 };
const TIERS = ['top', 'heart', 'base', 'other'] as const;
/** The notes shown on the card are the ones a perfume is known for. */
const SIGNATURE_WEIGHT = 1;
/** How much a perfume's first, second, third and fourth scene count. */
const SCENE_WEIGHTS = [1, 0.7, 0.5, 0.35];
/** An ingredient seen in few perfumes says little about how it smells. */
const FEW_PERFUMES = 3;

function ingredientsOf(notes: LibraryNotes, signature: string[] = []): Weights {
  const weights: Weights = new Map();
  for (const tier of TIERS) {
    for (const name of (notes[tier] ?? []).map(ingredientOf)) {
      weights.set(name, Math.max(weights.get(name) ?? 0, TIER_WEIGHT[tier]));
    }
  }
  for (const name of new Set(signature.map(ingredientOf))) {
    weights.set(name, (weights.get(name) ?? 0) + SIGNATURE_WEIGHT);
  }
  return weights;
}

const lengthOf = (weights: Weights) => Math.hypot(...weights.values());

/** From 0, nothing in common, to 1, the same. */
function cosine(a: Weights, b: Weights): number {
  const lengths = lengthOf(a) * lengthOf(b);
  if (lengths === 0) return 0;
  return [...a].reduce((sum, [key, weight]) => sum + weight * (b.get(key) ?? 0), 0) / lengths;
}

function sharedKeys(a: Weights, b: Weights): string[] {
  return [...a]
    .filter(([key]) => b.has(key))
    .sort(([x, xa], [y, ya]) => ya * b.get(y)! - xa * b.get(x)! || x.localeCompare(y))
    .map(([key]) => key);
}

const strongestFirst = (weights: Weights) =>
  [...weights].filter(([, w]) => w > 0).sort(([x, a], [y, b]) => b - a || x.localeCompare(y));

const overlap = <T>(a: T[], b: T[]) =>
  a.filter((item) => b.includes(item)).length / new Set([...a, ...b]).size;

const wordsOf = (text: string) => norm(text).replace(/['’]/g, '').split(/[^a-z0-9]+/).filter(Boolean);
const GENERIC_HOUSE_WORDS = new Set(['maison', 'parfum', 'parfums', 'paris', 'london', 'the']);

/** The same perfume in the source, under exactly the same name and a house that matches. */
function findInSource(fragrance: Fragrance, source: SourcePerfume[]) {
  const name = wordsOf(fragrance.name).join(' ');
  const house = wordsOf(fragrance.brand).filter((word) => !GENERIC_HOUSE_WORDS.has(word));
  return source.find(
    (other) =>
      wordsOf(other.name).join(' ') === name &&
      wordsOf(other.house).some((word) => house.includes(word)),
  );
}

export function matchScents(everySource: SourcePerfume[]) {
  const inSource = new Map(FULL_CATALOG.map((f) => [f.id, findInSource(f, everySource)]));
  const sold = new Set(inSource.values());
  /** The shop's own perfumes are added from its catalogue, so they are counted once. */
  const source = everySource.filter((perfume) => !sold.has(perfume));
  const everyIngredients = [
    ...source.map(({ notes }) => ingredientsOf(notes)),
    ...FULL_CATALOG.map(({ pyramid }) => ingredientsOf(pyramid)),
  ];

  /** Rare ingredients count for more: sharing lilac says more than sharing musk. */
  const usedBy = new Map<string, number>();
  for (const ingredients of everyIngredients) {
    for (const name of ingredients.keys()) usedBy.set(name, (usedBy.get(name) ?? 0) + 1);
  }
  const rarity = (name: string) => Math.log(1 + everyIngredients.length / usedBy.get(name)!);

  /** Learned from the library: how much more often a word describes perfumes with this ingredient. */
  const wordCounts = new Map<string, number>();
  for (const word of source.flatMap(({ smells }) => smells)) {
    wordCounts.set(word, (wordCounts.get(word) ?? 0) + 1);
  }
  const words = [...wordCounts].filter(([, count]) => count > FEW_PERFUMES).map(([word]) => word);
  const usual = (word: string) => wordCounts.get(word)! / source.length;
  const wordsByIngredient = new Map<string, Weights>();
  for (const ingredient of usedBy.keys()) {
    const having = source.filter((_, i) => everyIngredients[i].has(ingredient));
    wordsByIngredient.set(
      ingredient,
      new Map(
        words.map((word) => {
          const count = having.filter(({ smells }) => smells.includes(word)).length;
          const share = (count + FEW_PERFUMES * usual(word)) / (having.length + FEW_PERFUMES);
          return [word, share - usual(word)];
        }),
      ),
    );
  }
  const smellsOf = (ingredients: Weights): Weights => {
    const total: Weights = new Map();
    for (const [name, weight] of ingredients) {
      for (const [word, lift] of wordsByIngredient.get(name)!) {
        total.set(word, (total.get(word) ?? 0) + weight * lift);
      }
    }
    return new Map(strongestFirst(total));
  };

  /** The source's own words for a perfume we sell, which are better than an estimate. */
  const publishedSmells = (id: string): Weights | undefined => {
    const smells = inSource.get(id)?.smells ?? [];
    return smells.length > 0
      ? new Map(smells.map((word, i) => [word, SCENE_WEIGHTS[i] ?? 0.2]))
      : undefined;
  };

  const sceneIds = Object.keys(SCENES) as SceneId[];
  const rawScenes = (ingredients: Weights): Weights =>
    new Map(
      sceneIds.map((id) => [
        id,
        [...ingredients].reduce((sum, [name, w]) => sum + (SCENE_NOTES[id].test(name) ? w : 0), 0),
      ]),
    );
  const sceneTotals = everyIngredients.map(rawScenes);
  const usualScene = new Map(
    sceneIds.map((id) => [
      id,
      sceneTotals.reduce((sum, scenes) => sum + scenes.get(id)!, 0) / sceneTotals.length,
    ]),
  );
  /** Scenes that stand out in these notes. Dividing by √usual stops musk and woods winning every time. */
  const scenesFrom = (ingredients: Weights): SceneId[] =>
    strongestFirst(
      new Map(
        [...rawScenes(ingredients)].map(([id, w]) => [
          id,
          w / Math.sqrt(usualScene.get(id as SceneId) || 1),
        ]),
      ),
    )
      .slice(0, 3)
      .map(([id]) => id as SceneId);

  const shop = FULL_CATALOG.map((fragrance) => {
    const ingredients = ingredientsOf(fragrance.pyramid, fragrance.notes.map(({ name }) => name));
    // A signature note can be missing from the pyramid, and so from the library's counts.
    for (const name of ingredients.keys()) if (!usedBy.has(name)) ingredients.delete(name);
    const impression = IMPRESSIONS[fragrance.id];
    const scenes = impression?.scenes ?? scenesFrom(ingredients);
    return {
      fragrance,
      details: detailsOf(fragrance),
      profile: new Map([...ingredients].map(([name, w]) => [name, w * rarity(name)])) as Weights,
      smells: publishedSmells(fragrance.id) ?? smellsOf(ingredients),
      scenes: new Map(scenes.map((id, i) => [id, SCENE_WEIGHTS[i] ?? 0.2])) as Weights,
      smellsLike: impression?.smellsLike ?? null,
    };
  });
  type ShopScent = (typeof shop)[number];

  const genderFit = (a: ShopScent, b: ShopScent) => {
    const [mine, theirs] = [a.details.gender, b.details.gender];
    if (mine === theirs) return 0.05;
    return mine === 'unisex' || theirs === 'unisex' ? 0 : -0.2;
  };
  const wearFit = ({ details: a }: ShopScent, { details: b }: ShopScent) =>
    0.1 * overlap([...a.seasons, ...a.times], [...b.seasons, ...b.times]);
  const familyFit = ({ fragrance: a }: ShopScent, { fragrance: b }: ShopScent) => {
    if (a.family === b.family) return 0.25;
    return FAMILY_DETAILS[a.family].pairsWith.includes(b.family) ? 0.1 : 0;
  };

  const picks: Record<string, PerfumePicks> = {};
  for (const liked of shop) {
    const others = shop.filter((other) => other !== liked);
    const ranked = (score: (other: ShopScent) => number) =>
      others
        .map((other) => ({ other, score: score(other) + genderFit(liked, other) + wearFit(liked, other) }))
        .sort((a, b) => b.score - a.score)
        .map(({ other }) => other);

    picks[liked.fragrance.id] = {
      smellsLike: liked.smellsLike,
      notes: ranked((other) => cosine(liked.profile, other.profile) + familyFit(liked, other)).flatMap((other) => {
        const shares = sharedKeys(liked.profile, other.profile);
        const isRelated = shares.length > 0 || liked.fragrance.family === other.fragrance.family;
        return isRelated ? [{ id: other.fragrance.id, shares }] : [];
      }),
      feeling: ranked(
        (other) => cosine(liked.scenes, other.scenes) + 0.3 * cosine(liked.smells, other.smells),
      ).flatMap((other) => {
        const [scene] = sharedKeys(liked.scenes, other.scenes) as SceneId[];
        return scene ? [{ id: other.fragrance.id, scene: SCENES[scene].like }] : [];
      }),
    };
  }

  const described = (scenes: SceneId[]) => ({
    feelsLike: scenes.map((id) => SCENES[id].like),
    mood: scenes.length > 0 ? SCENES[scenes[0]].mood : '',
  });
  const library: LibraryPerfume[] = [
    ...shop.map(({ fragrance, details, smells, scenes }) => ({
      id: fragrance.id,
      name: fragrance.name,
      house: details.house.name,
      source: 'shop' as const,
      notes: fragrance.pyramid,
      smells: [...smells.keys()].slice(0, 4),
      description: fragrance.description,
      concentration: fragrance.concentration,
      seasons: details.seasons,
      timesOfDay: details.times,
      ...described([...scenes.keys()] as SceneId[]),
    })),
    ...source.map((perfume, i) => ({
      ...perfume,
      // The shop's ids are older and one also names another perfume in the source.
      id: `scento:${perfume.id}`,
      source: 'scento' as const,
      ...described(scenesFrom(everyIngredients[i])),
    })),
  ];
  return { picks, library };
}
