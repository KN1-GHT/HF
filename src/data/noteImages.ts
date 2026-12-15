import credits from './noteCredits.json';
import library from './noteLibrary.json';

export interface NoteCredit {
  title: string;
  page: string;
  license: string;
  licenseUrl?: string;
  artist: string;
}

export interface NoteImage {
  src: string;
  /** Set for photos whose licence asks us to name the author. */
  credit?: NoteCredit;
}

/** Note slug to image file. Several notes can share one image. */
const LIBRARY: Record<string, string | undefined> = library;
const CREDITS: Record<string, NoteCredit | undefined> = credits;

/** Perfumery names the library lists under another name. First match wins. */
const ALIASES: [RegExp, string][] = [
  [/ambergris|ambrox/, 'ambrox'],
  [/amberwood/, 'golden-amberwood'],
  [/agarwood/, 'oud'],
  [/apple/, 'apple-tree'],
  [/apricot/, 'apricot-nectar'],
  [/cardamom/, 'fresh-cardamom'],
  [/cashmeran/, 'cashmere-musk'],
  [/cinnamon/, 'cinnamon-bark'],
  [/cistus/, 'labdanum'],
  [/clove/, 'clove'],
  [/cognac/, 'french-cognac'],
  [/cypress/, 'cypress-wood'],
  [/damask/, 'damascena-rose'],
  [/fir\b/, 'fir-balsam'],
  [/guaiac/, 'gaiac-wood'],
  [/hinoki/, 'warm-hinoki-wood'],
  [/juniper/, 'juniper-berry'],
  [/lemon/, 'lemon'],
  [/lilac/, 'lilacs'],
  [/lily of the valley/, 'lily-of-the-valley'],
  [/lily/, 'white-lily'],
  [/lime\b/, 'persian-lime'],
  [/lotus/, 'lotus-blossom'],
  [/magnolia/, 'pink-magnolia'],
  [/mahogany|acajou|rosewood/, 'wood'],
  [/mandarin|mandora/, 'mandarin-oil'],
  [/neroli/, 'orange-blossom'],
  [/oakwood|\boak\b/, 'oak-chip'],
  [/olibanum/, 'frankincense'],
  [/orris/, 'orris-concrete'],
  [/papyrus/, 'indian-papyrus-essence'],
  [/passion ?fruit/, 'purple-passion-fruit'],
  [/peru balsam/, 'resin'],
  [/petitgrain/, 'petitgrain-bigarade'],
  [/petrichor/, 'fresh-rain-accord'],
  [/pimento|allspice/, 'pimento'],
  [/\bpine\b/, 'mediterranean-pine-needles'],
  [/pomelo/, 'pomelo'],
  [/praline/, 'vanilla-praline'],
  [/rosemary/, 'italian-rosemary'],
  [/saffron/, 'persian-saffron'],
  [/\bsage\b/, 'sage-essence'],
  [/violet(?! lea)/, 'violet-flower'],
  [/yuzu/, 'bright-yuzu'],
  [/\bcedar/, 'virginia-cedar'],
  [/vermouth/, 'vermouth'],
];

function findSlug(name: string): string | undefined {
  const words = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

  const exact = LIBRARY[words.join('-')];
  if (exact) return exact;

  const alias = ALIASES.find(([pattern]) => pattern.test(words.join(' ')))?.[1];
  if (alias) return LIBRARY[alias];

  // "Haitian Vetiver" is still vetiver: drop the describing words in front.
  for (let start = 1; start < words.length; start += 1) {
    const match = LIBRARY[words.slice(start).join('-')];
    if (match) return match;
  }
  return undefined;
}

/** Picture of a note such as "Haitian Vetiver", or null when we have none. */
export function findNoteImage(name: string): NoteImage | null {
  const file = findSlug(name);
  if (!file) return null;
  return {
    src: `${import.meta.env.BASE_URL}images/notes/${file}.webp`,
    credit: CREDITS[file],
  };
}
