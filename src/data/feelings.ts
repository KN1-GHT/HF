/** Something a perfume can remind you of. `like` completes "It brings to mind …". */
export const SCENES = {
  fireside: { like: 'a wood fire on a cold night', mood: 'cosy' },
  temple: { like: 'incense in an old temple', mood: 'calm' },
  forest: { like: 'a walk through a pine forest', mood: 'clear-headed' },
  rain: { like: 'wet earth after rain', mood: 'grounded' },
  nightGarden: { like: 'a garden at night', mood: 'mysterious' },
  garden: { like: 'fresh flowers on a spring day', mood: 'romantic' },
  fruit: { like: 'ripe, juicy fruit', mood: 'cheerful' },
  citrus: { like: 'freshly peeled citrus', mood: 'awake' },
  barbershop: { like: 'a fresh shave at the barber', mood: 'put together' },
  dessert: { like: 'a warm dessert', mood: 'comforted' },
  bar: { like: 'a slow drink in a quiet bar', mood: 'indulgent' },
  spice: { like: 'a walk through a spice market', mood: 'bold' },
  leather: { like: 'a worn leather jacket', mood: 'confident' },
  clean: { like: 'clean skin and fresh sheets', mood: 'at ease' },
  wood: { like: 'polished wood', mood: 'steady' },
  glow: { like: 'golden evening light', mood: 'radiant' },
  powder: { like: 'soft face powder', mood: 'elegant' },
  sea: { like: 'sea air', mood: 'free' },
} as const satisfies Record<string, { like: string; mood: string }>;

export type SceneId = keyof typeof SCENES;

export interface Impression {
  /** Completes "To us, Oud Wood smells like …". */
  smellsLike: string;
  /** Strongest first. */
  scenes: SceneId[];
}

/**
 * How each perfume in the shop feels, in the shop's own words. Change these freely:
 * the picks follow on the next build. A perfume missing here gets its scenes from its notes.
 */
export const IMPRESSIONS: Partial<Record<string, Impression>> = {
  'heretic-nosferatu': {
    smellsLike: 'a garden at night just after rain: lilac, damp stone and a little smoke',
    scenes: ['nightGarden', 'rain', 'fireside'],
  },
  'tom-ford-oud-wood': {
    smellsLike: 'polished wood and warm spice in a quiet, low-lit room',
    scenes: ['wood', 'spice', 'bar'],
  },
  'le-labo-santal-33': {
    smellsLike: 'a worn leather jacket hanging in a cedar wardrobe',
    scenes: ['leather', 'wood', 'clean'],
  },
  'amouage-interlude-man': {
    smellsLike: 'thick incense smoke, dry herbs and old leather',
    scenes: ['temple', 'spice', 'leather', 'fireside'],
  },
  'maison-crivelli-hibiscus': {
    smellsLike: 'a spiced rose dessert, still warm, with resin melting underneath',
    scenes: ['spice', 'dessert', 'temple', 'nightGarden'],
  },
  'thameen-carved-mist': {
    smellsLike: 'a cold citrus aperitif on a mountain morning',
    scenes: ['citrus', 'forest', 'bar'],
  },
  'heretic-dirty-hinoki': {
    smellsLike: 'a wooden temple deep in a pine forest',
    scenes: ['forest', 'temple', 'wood'],
  },
  'harmonist-sun-force': {
    smellsLike: 'late sun on citrus, honey and saffron',
    scenes: ['glow', 'citrus', 'spice', 'temple'],
  },
  'mfk-baccarat-rouge-540': {
    smellsLike: 'warm, airy sweetness, like burnt sugar and evening light on skin',
    scenes: ['glow', 'dessert', 'clean'],
  },
  'pdm-layton': {
    smellsLike: 'a fresh shave and a crisp apple, then warm vanilla',
    scenes: ['barbershop', 'fruit', 'dessert'],
  },
  'margiela-by-the-fireplace': {
    smellsLike: 'chestnuts roasting over a wood fire on a cold night',
    scenes: ['fireside', 'dessert', 'spice'],
  },
  'kilian-angels-share': {
    smellsLike: 'a glass of cognac beside a warm cinnamon dessert',
    scenes: ['bar', 'dessert', 'fireside'],
  },
  'versace-bright-crystal': {
    smellsLike: 'iced fruit and freshly cut peonies',
    scenes: ['fruit', 'garden', 'clean'],
  },
  'maison-amouage-elixir': {
    smellsLike: 'ripe passionfruit against smoky wood and dark leather',
    scenes: ['fruit', 'leather', 'spice', 'fireside'],
  },
  'initio-side-effect': {
    smellsLike: 'a fresh shave in a cabin surrounded by fir trees',
    scenes: ['barbershop', 'forest', 'wood'],
  },
  'byredo-gypsy-water': {
    smellsLike: 'a campfire in a pine forest, with vanilla on warm skin',
    scenes: ['forest', 'fireside', 'clean'],
  },
  'gucci-guilty-gold': {
    smellsLike: 'lilac and rose in the last golden light of the day',
    scenes: ['garden', 'glow', 'nightGarden'],
  },
  'miss-dior-blooming': {
    smellsLike: 'an armful of fresh roses and peonies, and clean cotton',
    scenes: ['garden', 'clean', 'powder'],
  },
};

/** What each ingredient brings to mind, for perfumes nobody has described by hand. */
export const SCENE_NOTES: Record<SceneId, RegExp> = {
  fireside: /\b(smoke|smoked|embers|coal|birch|guaiac wood|chestnut|palo santo)\b/,
  temple: /\b(incense|myrrh|opoponax|elemi|benzoin|labdanum|resins?|styrax|mastic|hinoki)\b/,
  forest: /\b(pine|fir|juniper|cypress|cedar|oakmoss|treemoss|fern|galbanum|myrtle)\b/,
  rain: /\b(vetiver|patchouli|petrichor|soil|mossy|mineral|cypriol|carrot|violet leaf|oakmoss|ivy)\b/,
  nightGarden: /\b(tuberose|night|lilac|gardenia|ylang-ylang|datura|jasmine|osmanthus|orchid|hyacinth)\b/,
  garden:
    /\b(rose|peony|magnolia|freesia|lily|flowers?|floral|petal|petalia|honeysuckle|cyclamen|geranium|lotus|sweet pea|wisteria|daffodil|hawthorn)\b/,
  fruit:
    /\b(apple|pear|peach|plum|pineapple|raspberry|blackberry|strawberry|blueberry|blackcurrant|currant|lychee|mango|melon|passionfruit|pomegranate|apricot|guava|fruits?|berries|coconut|rhubarb|fig)\b/,
  citrus:
    /\b(bergamot|lemon|mandarin|lime|grapefruit|orange|yuzu|citrus|petitgrain|neroli|verbena|pomelo|mandora|litsea)\b(?! blossom)/,
  barbershop: /\b(lavender|sage|rosemary|mint|basil|tarragon|coriander|geranium)\b/,
  dessert:
    /\b(vanilla|caramel|praline|sugar|chocolate|marshmallow|almond|milk|toffee|tonka bean|gourmand|cr[eè]me|panna|kulfi|popcorn|hazelnut|gingerbread|maple|honey)\b/,
  bar: /\b(rum|cognac|liquor|amaretto|tobacco|coffee|absinthe|oak|vermouth|davana|dates?)\b/,
  spice:
    /\b(pepper|cardamom|saffron|cinnamon|clove|nutmeg|ginger|pimento|spicy?|spices|turmeric|caraway|anise|cumin)\b/,
  leather: /\b(leather|animalic|civet)\b/,
  clean: /\b(musk|aldehydes|white woods|hedione|cotton|sylkolide|solar)\b/,
  wood: /\b(oud|sandalwood|cedar|rosewood|wood|woods|woody|teak|mahogany|papyrus|timberwood|cashmere)\b/,
  glow: /\b(amber|ambergris|saffron|honey|beeswax|marigold)\b/,
  powder: /\b(iris|violet|heliotrope|mimosa|carnation)\b(?! leaf)/,
  sea: /\b(sea|salt|salty|marine|aquatic|algae|calone|sand)\b/,
};
