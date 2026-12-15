import type { Fragrance, ScentNote } from '../types/fragrance';

const ENDPOINT = 'https://www.scento.com/mcp';
const TIMEOUT_MS = 6000;

export interface ScentoProfile {
  description: string;
  pyramid: Fragrance['pyramid'];
  pageUrl: string;
}

interface PortraitResponse {
  result?: {
    isError?: boolean;
    structuredContent?: {
      lede?: string;
      detail?: {
        found?: boolean;
        name?: string;
        house?: string;
        pyramid?: Partial<Fragrance['pyramid']> | null;
        character?: string | null;
      };
      scento_page?: { url?: string };
    };
  };
}

const words = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ'’]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

const GENERIC_HOUSE_WORDS = new Set(['maison', 'parfum', 'parfums', 'paris', 'london', 'the', 'le', 'de']);

/**
 * Scento answers with its closest match, which can be a different perfume
 * ("Bright Crystal" returns "Bright Crystal Absolu"), so check it is ours.
 */
function isSamePerfume(fragrance: Fragrance, name: string, house: string) {
  if (words(fragrance.name).join(' ') !== words(name).join(' ')) return false;
  const houseWords = words(house);
  return words(fragrance.brand).some(
    (word) => !GENERIC_HOUSE_WORDS.has(word) && houseWords.includes(word),
  );
}

async function requestProfile(fragrance: Fragrance): Promise<ScentoProfile | null> {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: {
        name: 'perfume-portrait',
        arguments: { perfume: `${fragrance.name} ${fragrance.brand}` },
      },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Scento responded ${response.status}`);

  const { result } = (await response.json()) as PortraitResponse;
  const content = result?.structuredContent;
  if (!content || result.isError) throw new Error('Scento returned no data');

  const { detail } = content;
  if (
    !detail?.name ||
    !detail.house ||
    detail.found === false ||
    !isSamePerfume(fragrance, detail.name, detail.house)
  ) {
    return null;
  }

  // Some perfumes only have a flat list of notes. Ours has the tiers, so use that.
  const { top, heart, base } = detail.pyramid ?? {};
  if (!top?.length || !heart?.length || !base?.length) return null;

  return {
    description: detail.character || content.lede || fragrance.description,
    pyramid: { top, heart, base },
    pageUrl: content.scento_page?.url?.startsWith('https://www.scento.com/')
      ? content.scento_page.url
      : 'https://www.scento.com/perfumes',
  };
}

const cache = new Map<string, Promise<ScentoProfile | null>>();

/** Resolves to null when Scento lacks this perfume or its tiers, or cannot be reached. */
export function loadScentoProfile(fragrance: Fragrance): Promise<ScentoProfile | null> {
  const cached = cache.get(fragrance.id);
  if (cached) return cached;

  const request = requestProfile(fragrance).catch(() => {
    // Forget failures so reopening the card tries again.
    cache.delete(fragrance.id);
    return null;
  });
  cache.set(fragrance.id, request);
  return request;
}

const KIND_PATTERNS: [ScentNote['kind'], RegExp][] = [
  ['spice', /pepper|cardamom|saffron|cinnamon|clove|nutmeg|pimento|ginger|cumin/],
  ['wood', /wood|oud|cedar|oak|papyrus|cashmeran|\bpine\b|birch/],
  ['citrus', /bergamot|lemon|lime|orange(?! blossom)|mandarin|grapefruit|yuzu|neroli/],
  ['floral', /jasmine|rose|iris|orris|violet|lavender|geranium|blossom|peony|magnolia|lily|tuberose/],
  ['fruit', /apple|chestnut|praline|pear|peach|plum|berry|pomegranate|raspberry/],
  ['resin', /amber|ambrox|vanilla|incense|benzoin|labdanum|opoponax|tonka|musk|cognac|leather/],
  ['marine', /marine|sea|salt|water/],
];

/** Picks the artwork for a note Scento only gives us by name. */
export function toScentNote(name: string): ScentNote {
  const lower = name.toLowerCase();
  const match = KIND_PATTERNS.find(([, pattern]) => pattern.test(lower));
  return { name, kind: match?.[0] ?? 'herb' };
}
