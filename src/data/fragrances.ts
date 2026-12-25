import type {
  EssentialCategory,
  Fragrance,
  FragranceFamilySlide,
  MemberTier,
} from '../types/fragrance';

const publicImage = (filename: string) =>
  `${import.meta.env.BASE_URL}images/${filename}`;

export interface NavDropdownItem {
  label: string;
  subItems?: string[];
}

export interface NavItem {
  label: string;
  href: string;
  active?: boolean;
  dropdown?: NavDropdownItem[];
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '#top', active: true },
  {
    label: 'Perfumes',
    href: '#shop',
    dropdown: [
      {
        label: 'Men',
        subItems: ['Niche', 'Designer', 'Middle Eastern', 'Gift Sets'],
      },
      {
        label: 'Women',
        subItems: ['Floral & Soft', 'Niche', 'Designer', 'Discovery Sets'],
      },
      {
        label: 'Unisex',
        subItems: ['Oud & Resin', 'Citrus & Tea', 'Woody Botanicals', 'Limited Editions'],
      },
    ],
  },
  { label: 'Incense & Aromas', href: '#fragrance-family' },
  { label: 'Aroma', href: '#spring-curation' },
  { label: 'Members', href: '#members' },
  { label: 'Quiz', href: '#curated-essentials' },
  { label: 'Wellbeing', href: '#brand-story' },
  { label: 'Decants', href: '#shop' },
];

export const SPRING_HIGHLIGHTS: Fragrance[] = [
  {
    id: 'heretic-nosferatu',
    brand: 'HERETIC PARFUM',
    name: 'Nosferatu',
    concentration: 'Eau de Parfum',
    volume: '30 ml',
    priceNpr: 24500,
    image: publicImage('figma/products/nosferatu.webp'),
    notes: [
      { name: 'Lilac', kind: 'floral' },
      { name: 'Ambergris', kind: 'resin' },
      { name: 'Oud', kind: 'wood' },
      { name: 'Vetiver', kind: 'herb' },
    ],
    pyramid: {
      top: ['Rain Petrichor', 'Pink Pepper', 'Violet Leaf'],
      heart: ['Night-Blooming Lilac', 'Orris Root', 'Cypriol'],
      base: ['Vegan Ambergris', 'Smoked Oud', 'Haitian Vetiver'],
    },
    description:
      'Damp stone, midnight lilac, and botanical smoke sculpted in small apothecary batches, bottled by hand to linger on the skin long after dusk.',
    categories: ['best-sellers', 'unisex'],
    family: 'woody',
  },
  {
    id: 'tom-ford-oud-wood',
    brand: 'TOM FORD',
    name: 'Oud Wood',
    concentration: 'Eau de Parfum',
    volume: '30 ml',
    priceNpr: 18790,
    image: publicImage('figma/products/oud-wood.webp'),
    notes: [
      { name: 'Oud', kind: 'wood' },
      { name: 'Cardamom', kind: 'spice' },
      { name: 'Sandalwood', kind: 'wood' },
      { name: 'Amber', kind: 'resin' },
    ],
    pyramid: {
      top: ['Rosewood', 'Cardamom', 'Chinese Pepper'],
      heart: ['Oud Wood', 'Sandalwood', 'Vetiver'],
      base: ['Tonka Bean', 'Vanilla', 'Amber'],
    },
    description:
      'Rare oud wood, sandalwood, and Chinese pepper smoulder together, softened by warm tonka bean and amber.',
    categories: ['best-sellers', 'unisex'],
    family: 'woody',
  },
  {
    id: 'le-labo-santal-33',
    brand: 'LE LABO',
    name: 'Santal 33',
    concentration: 'Eau de Parfum',
    volume: '30 ml',
    priceNpr: 32580,
    image: publicImage('figma/products/santal-33.webp'),
    notes: [
      { name: 'Sandalwood', kind: 'wood' },
      { name: 'Cardamom', kind: 'spice' },
      { name: 'Iris', kind: 'floral' },
      { name: 'Cedar', kind: 'wood' },
    ],
    pyramid: {
      top: ['Cardamom', 'Violet'],
      heart: ['Iris', 'Papyrus', 'Ambrox'],
      base: ['Australian Sandalwood', 'Virginia Cedar', 'Leather'],
    },
    description:
      'Inspired by the rugged spirit of the American West, Santal 33 pairs dry Australian sandalwood and Virginia cedar with crisp cardamom, iris, and violet.',
    categories: ['best-sellers', 'unisex'],
    family: 'woody',
  },
  {
    id: 'amouage-interlude-man',
    brand: 'AMOUAGE',
    name: 'Interlude Man',
    concentration: 'Eau de Parfum',
    volume: '30 ml',
    priceNpr: 5500,
    image: publicImage('figma/products/interlude.webp'),
    notes: [
      { name: 'Oregano', kind: 'herb' },
      { name: 'Pimento', kind: 'spice' },
      { name: 'Frankincense', kind: 'resin' },
      { name: 'Agarwood', kind: 'wood' },
    ],
    pyramid: {
      top: ['Oregano', 'Pimento Berry', 'Bergamot'],
      heart: ['Frankincense', 'Opoponax', 'Amber'],
      base: ['Leather', 'Agarwood', 'Patchouli', 'Sandalwood'],
    },
    description:
      'An opulent storm of spice and sacred resin, Interlude Man layers fiery oregano and pimento berry over dense clouds of frankincense, opoponax, and amber.',
    categories: ['best-sellers', 'masculine'],
    family: 'amber',
  },
  {
    id: 'maison-crivelli-hibiscus',
    brand: 'THE HARMONIST',
    name: 'Hypnotizing Fire',
    concentration: 'Extrait de Parfum',
    volume: '50 ml',
    priceNpr: 32000,
    image: publicImage('bottle-amber-gold.jpg'),
    notes: [
      { name: 'Pimento', kind: 'spice' },
      { name: 'Patchouli', kind: 'herb' },
      { name: 'Vanilla', kind: 'resin' },
      { name: 'Iris', kind: 'floral' },
    ],
    pyramid: {
      top: ['Pimento Berry', 'Clove Bud', 'Bergamot'],
      heart: ['Bulgarian Rose', 'Indonesian Patchouli', 'Praline'],
      base: ['Madagascar Vanilla', 'Opoponax', 'Benzoin'],
    },
    description:
      'Glowing spiced rose and molten benzoin layered over creamy dark patchouli.',
    categories: ['new-arrivals', 'unisex'],
    family: 'amber',
  },
  {
    id: 'thameen-carved-mist',
    brand: 'THAMEEN LONDON',
    name: 'Fanfare',
    concentration: 'Extrait de Parfum',
    volume: '50 ml',
    priceNpr: 28900,
    image: publicImage('bottle-azure.webp'),
    notes: [
      { name: 'Neroli', kind: 'marine' },
      { name: 'Bergamot', kind: 'citrus' },
      { name: 'Juniper', kind: 'herb' },
      { name: 'Cedar', kind: 'wood' },
    ],
    pyramid: {
      top: ['Calabrian Bergamot', 'Bitter Neroli', 'Lemon Zest'],
      heart: ['Rosemary', 'Juniper Berry', 'Vermouth Accord'],
      base: ['Atlas Cedar', 'Vetiver', 'White Musk'],
    },
    description:
      'Crisp citrus mist and mountain juniper echoing crisp Himalayan morning air.',
    categories: ['new-arrivals', 'unisex'],
    family: 'citrus',
  },
  {
    id: 'heretic-dirty-hinoki',
    brand: 'HERETIC PARFUM',
    name: 'Dirty Hinoki',
    concentration: 'Eau de Parfum',
    volume: '50 ml',
    priceNpr: 22800,
    image: publicImage('bottle-noir.jpg'),
    notes: [
      { name: 'Cypress', kind: 'herb' },
      { name: 'Nutmeg', kind: 'spice' },
      { name: 'Thyme', kind: 'herb' },
      { name: 'Hinoki', kind: 'wood' },
    ],
    pyramid: {
      top: ['Japanese Cedar', 'Lemon Peel', 'Pine Needle'],
      heart: ['Nutmeg', 'Wild Thyme', 'Cypress'],
      base: ['Hinoki Wood', 'Olibanum', 'Elemi'],
    },
    description:
      'Sacred temple woods and crushed pine needles steeped in warm resinous incense.',
    categories: ['unisex'],
    family: 'woody',
  },
  {
    id: 'harmonist-sun-force',
    brand: 'THE HARMONIST',
    name: 'Sun Force',
    concentration: 'Parfum',
    volume: '50 ml',
    priceNpr: 31500,
    image: publicImage('bottle-amber-gold.jpg'),
    notes: [
      { name: 'Saffron', kind: 'spice' },
      { name: 'Cardamom', kind: 'spice' },
      { name: 'Pomelo', kind: 'citrus' },
      { name: 'Vetiver', kind: 'herb' },
    ],
    pyramid: {
      top: ['Pink Pomelo', 'Bulgarian Rose', 'Hawaiian Saffron'],
      heart: ['Cardamom', 'Incense', 'Honeycomb'],
      base: ['Sandalwood', 'Haitian Vetiver', 'Benzoin'],
    },
    description:
      'Radiant golden citrus wrapped in Himalayan saffron, cardamom, and sandalwood.',
    categories: ['new-arrivals', 'unisex'],
    family: 'citrus',
  },
];

export const CURATED_ESSENTIALS: Fragrance[] = [
  {
    id: 'mfk-baccarat-rouge-540',
    brand: 'MAISON FRANCIS KURKDJIAN',
    name: 'Baccarat Rouge 540',
    concentration: 'Eau de Parfum',
    volume: '30 ml',
    priceNpr: 24500,
    image: publicImage('figma/products/baccarat-rouge-540.webp'),
    notes: [
      { name: 'Saffron', kind: 'spice' },
      { name: 'Jasmine', kind: 'floral' },
      { name: 'Amberwood', kind: 'resin' },
      { name: 'Cedar', kind: 'wood' },
    ],
    pyramid: {
      top: ['Saffron', 'Jasmine'],
      heart: ['Amberwood', 'Ambergris'],
      base: ['Fir Resin', 'Cedar'],
    },
    description:
      'Luminous and weightless yet remarkably tenacious, Baccarat Rouge 540 weaves delicate saffron threads and airy jasmine into a glowing amberwood trail.',
    categories: ['best-sellers', 'unisex'],
    family: 'amber',
  },
  {
    id: 'pdm-layton',
    brand: 'PARFUMS DE MARLY',
    name: 'Layton',
    concentration: 'Eau de Parfum',
    volume: '30 ml',
    priceNpr: 18790,
    image: publicImage('figma/products/layton.webp'),
    notes: [
      { name: 'Green Apple', kind: 'fruit' },
      { name: 'Lavender', kind: 'floral' },
      { name: 'Cardamom', kind: 'spice' },
      { name: 'Vanilla', kind: 'resin' },
    ],
    pyramid: {
      top: ['Green Apple', 'Lavender', 'Bergamot', 'Mandarin'],
      heart: ['Geranium', 'Violet', 'Jasmine'],
      base: ['Vanilla', 'Cardamom', 'Sandalwood', 'Pepper'],
    },
    description:
      'Aristocratic warmth meets vibrant freshness in Layton, where crisp green apple and aromatic lavender give way to a spiced heart of cardamom and vanilla.',
    categories: ['best-sellers', 'masculine'],
    family: 'aromatic',
  },
  {
    id: 'margiela-by-the-fireplace',
    brand: 'MAISON MARGIELA',
    name: 'By the Fireplace',
    concentration: 'Eau de Toilette',
    volume: '30 ml',
    priceNpr: 32580,
    image: publicImage('figma/products/by-the-fireplace.webp'),
    notes: [
      { name: 'Clove', kind: 'spice' },
      { name: 'Guaiac', kind: 'wood' },
      { name: 'Chestnut', kind: 'fruit' },
      { name: 'Vanilla', kind: 'resin' },
    ],
    pyramid: {
      top: ['Clove Oil', 'Pink Pepper', 'Orange Blossom'],
      heart: ['Chestnut', 'Guaiac Wood', 'Juniper'],
      base: ['Vanilla', 'Peru Balsam', 'Cashmeran'],
    },
    description:
      'Evoking the comfort of a crackling hearth on a freezing winter evening, By the Fireplace blends spicy clove oil and smoky guaiac wood with the sweetness of chestnut.',
    categories: ['best-sellers', 'unisex'],
    family: 'woody',
  },
  {
    id: 'kilian-angels-share',
    brand: 'KILIAN PARIS',
    name: 'Angels\' Share',
    concentration: 'Eau de Parfum',
    volume: '30 ml',
    priceNpr: 5500,
    image: publicImage('figma/products/angels-share.webp'),
    notes: [
      { name: 'Cognac', kind: 'resin' },
      { name: 'Cinnamon', kind: 'spice' },
      { name: 'Oak', kind: 'wood' },
      { name: 'Praline', kind: 'fruit' },
    ],
    pyramid: {
      top: ['Cognac'],
      heart: ['Cinnamon', 'Tonka Bean', 'Oak'],
      base: ['Praline', 'Vanilla', 'Sandalwood'],
    },
    description:
      'Inspired by eighth-generation cognac heritage, Angels\' Share opens with the rich, boozy warmth of oak-aged cognac essence infused with cinnamon and tonka bean.',
    categories: ['best-sellers', 'unisex'],
    family: 'amber',
  },
  {
    id: 'versace-bright-crystal',
    brand: 'VERSACE',
    name: 'Bright Crystal',
    concentration: 'Eau de Toilette',
    volume: '90 ml',
    priceNpr: 14800,
    image: publicImage('bottle-crystal-pink.webp'),
    notes: [
      { name: 'Yuzu', kind: 'fruit' },
      { name: 'Peony', kind: 'floral' },
      { name: 'Pomegranate', kind: 'fruit' },
      { name: 'Magnolia', kind: 'floral' },
    ],
    pyramid: {
      top: ['Iced Yuzu', 'Pomegranate', 'Water Accord'],
      heart: ['Peony', 'Magnolia', 'Lotus Blossom'],
      base: ['Acajou Wood', 'Vegetal Amber', 'Musk'],
    },
    description:
      'Luminous frosted yuzu and velvety pink peony for effortless daytime radiance.',
    categories: ['feminine'],
    family: 'floral',
  },
  {
    id: 'maison-amouage-elixir',
    brand: 'MAISON CRIVELLI',
    name: 'Oud Maracujá',
    concentration: 'Extrait de Parfum',
    volume: '50 ml',
    priceNpr: 34500,
    image: publicImage('bottle-amber-gold.jpg'),
    notes: [
      { name: 'Jasmine', kind: 'floral' },
      { name: 'Saffron', kind: 'spice' },
      { name: 'Passionfruit', kind: 'fruit' },
      { name: 'Oud', kind: 'wood' },
    ],
    pyramid: {
      top: ['Passionfruit', 'Turkish Rose', 'Saffron'],
      heart: ['Agarwood (Oud)', 'Indonesian Patchouli', 'Benzoin'],
      base: ['Cistus Labdanum', 'Leather', 'Vanilla'],
    },
    description:
      'Vibrant tropical passionfruit colliding with deep smoky oud and dark leather.',
    categories: ['new-arrivals', 'unisex'],
    family: 'amber',
  },
  {
    id: 'initio-side-effect',
    brand: 'INITIO PARFUMS',
    name: 'Oud for Greatness Neo',
    concentration: 'Eau de Parfum',
    volume: '90 ml',
    priceNpr: 38900,
    image: publicImage('bottle-midnight-oud.jpg'),
    notes: [
      { name: 'Lavender', kind: 'floral' },
      { name: 'Fir Balsam', kind: 'herb' },
      { name: 'Bergamot', kind: 'citrus' },
      { name: 'Oud', kind: 'wood' },
    ],
    pyramid: {
      top: ['Calabrian Bergamot', 'Highland Lavender'],
      heart: ['Fir Balsam', 'Saffron', 'Nutmeg'],
      base: ['Natural Agarwood', 'Patchouli', 'Musk'],
    },
    description:
      'Magnetic balsamic fir and crisp bergamot anchored by commanding natural oud.',
    categories: ['new-arrivals', 'unisex'],
    family: 'aromatic',
  },
  {
    id: 'byredo-gypsy-water',
    brand: 'BYREDO',
    name: 'Gypsy Water',
    concentration: 'Eau de Parfum',
    volume: '100 ml',
    priceNpr: 29500,
    image: publicImage('bottle-azure.webp'),
    notes: [
      { name: 'Juniper', kind: 'herb' },
      { name: 'Incense', kind: 'resin' },
      { name: 'Orris', kind: 'floral' },
      { name: 'Pine', kind: 'wood' },
    ],
    pyramid: {
      top: ['Bergamot', 'Juniper Berries', 'Pepper'],
      heart: ['Incense', 'Pine Needles', 'Orris'],
      base: ['Amber', 'Vanilla', 'Sandalwood'],
    },
    description:
      'Fresh earth, pine needles, and luminous incense over creamy sandalwood.',
    categories: ['unisex'],
    family: 'woody',
  },
  {
    id: 'gucci-guilty-gold',
    brand: 'GUCCI',
    name: 'Guilty Pour Femme',
    concentration: 'Eau de Parfum',
    volume: '90 ml',
    priceNpr: 18400,
    image: publicImage('bottle-amber-gold.jpg'),
    notes: [
      { name: 'Mandora', kind: 'citrus' },
      { name: 'Amber', kind: 'resin' },
      { name: 'Rose', kind: 'floral' },
      { name: 'Patchouli', kind: 'herb' },
    ],
    pyramid: {
      top: ['Mandora', 'Pink Pepper', 'Bergamot'],
      heart: ['Lilac', 'Rose', 'Violet'],
      base: ['Patchouli', 'Amber'],
    },
    description:
      'Golden citrus and velvet lilac warmed by rich patchouli and sensual amber.',
    categories: ['feminine'],
    family: 'floral',
  },
  {
    id: 'miss-dior-blooming',
    brand: 'DIOR',
    name: 'Miss Dior Blooming',
    concentration: 'Eau de Parfum',
    volume: '100 ml',
    priceNpr: 21500,
    image: publicImage('bottle-rose-ribbon.jpg'),
    notes: [
      { name: 'Iris', kind: 'floral' },
      { name: 'Lily', kind: 'floral' },
      { name: 'Apricot', kind: 'fruit' },
      { name: 'Musk', kind: 'resin' },
    ],
    pyramid: {
      top: ['Calabrian Bergamot', 'Sweet Pea'],
      heart: ['Damask Rose', 'Peony', 'Iris'],
      base: ['White Musk', 'Soft Cedar'],
    },
    description:
      'A tender bouquet of freshly cut Damask roses, silk peony, and airy white musk.',
    categories: ['feminine'],
    family: 'floral',
  },
];

export const FRAGRANCE_FAMILIES: FragranceFamilySlide[] = [
  {
    id: 'woody',
    title: 'Woody',
    description:
      'Grounded, meditative, and richly textured. Himalayan cedar, sacred hinoki, smoked vetiver, and creamy sandalwood anchor compositions with timeless depth.',
    image: publicImage('figma/family-woody.webp'),
    notes: [
      { name: 'Cedarwood', kind: 'wood' },
      { name: 'Hinoki', kind: 'wood' },
      { name: 'Vetiver', kind: 'herb' },
      { name: 'Sandalwood', kind: 'wood' },
      { name: 'Cypress', kind: 'herb' },
      { name: 'Oud', kind: 'wood' },
    ],
  },
  {
    id: 'citrus',
    title: 'Citrus',
    description:
      'Bright, zesty, and uplifting. Citrus scents burst with crisp energy, pairing sunlit Mediterranean bergamot, bitter neroli, and yuzu peel with aromatic herbs for effortless clarity.',
    image: publicImage('figma/family-citrus.webp'),
    notes: [
      { name: 'Bergamot', kind: 'citrus' },
      { name: 'Petitgrain', kind: 'herb' },
      { name: 'Yuzu', kind: 'citrus' },
      { name: 'Mandarin', kind: 'citrus' },
      { name: 'Lemon', kind: 'citrus' },
      { name: 'Lime', kind: 'citrus' },
    ],
  },
  {
    id: 'floral',
    title: 'Floral',
    description:
      'Luminous, expressive, and endlessly nuanced. From dew-kissed Damask rose and night-blooming lilac to velvety iris butter and magnolia.',
    image: publicImage('hero-spring.webp'),
    imagePosition: 'right',
    notes: [
      { name: 'Rose', kind: 'floral' },
      { name: 'Peony', kind: 'floral' },
      { name: 'Iris', kind: 'floral' },
      { name: 'Jasmine', kind: 'floral' },
      { name: 'Lilac', kind: 'floral' },
      { name: 'Neroli', kind: 'floral' },
    ],
  },
  {
    id: 'amber',
    title: 'Amber & Oud',
    description:
      'Opulent, warm, and intoxicating. Molten benzoin, spiced Himalayan saffron, Madagascar vanilla, and resinous agarwood built for unforgettable sillage.',
    image: publicImage('figma/products/baccarat-rouge-540.webp'),
    notes: [
      { name: 'Saffron', kind: 'spice' },
      { name: 'Ambergris', kind: 'resin' },
      { name: 'Oud', kind: 'wood' },
      { name: 'Vanilla', kind: 'resin' },
      { name: 'Labdanum', kind: 'resin' },
      { name: 'Cardamom', kind: 'spice' },
    ],
  },
  {
    id: 'aromatic',
    title: 'Aromatic',
    description:
      'Crisp, invigorating, and modern. Alpine lavender, crushed juniper berry, fir balsam, and wild thyme evoke high-altitude clarity.',
    image: publicImage('hero-spring.webp'),
    imagePosition: 'left',
    notes: [
      { name: 'Lavender', kind: 'floral' },
      { name: 'Juniper', kind: 'herb' },
      { name: 'Thyme', kind: 'herb' },
      { name: 'Rosemary', kind: 'herb' },
      { name: 'Fir Balsam', kind: 'herb' },
      { name: 'Sage', kind: 'herb' },
    ],
  },
];

export const ESSENTIAL_TABS: { id: EssentialCategory; label: string }[] = [
  { id: 'best-sellers', label: 'Best Sales' },
  { id: 'new-arrivals', label: 'New Additions' },
  { id: 'feminine', label: 'Top Feminine' },
  { id: 'masculine', label: 'Top Masculine' },
  { id: 'unisex', label: 'Top Unisex' },
];

/** Every fragrance, each listed once. */
export const FULL_CATALOG: Fragrance[] = [
  ...SPRING_HIGHLIGHTS,
  ...CURATED_ESSENTIALS,
];

export const MEMBER_TIERS: MemberTier[] = [
  {
    id: 'top-note',
    levelLabel: 'Level 1 collection',
    name: 'The Explorer',
    subtitle: '0 – 1,000 points',
    minPoints: 0,
    pointValueNpr: 1,
    perks: [
      'Welcome 2ml decant credit',
      'Early access to seasonal drops',
      'Dedicated fragrance care support',
    ],
  },
  {
    id: 'middle-note',
    levelLabel: 'Level 2 collection',
    name: 'The Curator',
    subtitle: '1,001 – 3,500 points',
    minPoints: 1001,
    pointValueNpr: 1.5,
    perks: [
      'Everything in The Explorer',
      'Complimentary express delivery across Nepal',
      'Two curated discovery samples per order',
    ],
  },
  {
    id: 'base-note',
    levelLabel: 'Level 3 collection',
    name: 'The Connoisseur',
    subtitle: '3,501 – 7,500 points',
    minPoints: 3501,
    pointValueNpr: 2,
    perks: [
      'Everything in The Curator',
      'Private scent wardrobe consultation',
      'Priority allocation on limited niche releases',
    ],
  },
  {
    id: 'sillage',
    levelLabel: 'Level 4 collection',
    name: 'The Inner Circle',
    subtitle: '7,501+ points',
    minPoints: 7501,
    pointValueNpr: 3,
    perks: [
      'Everything in The Connoisseur',
      'Annual bespoke fragrance gift curation',
      'Complimentary monogrammed luxury gift wrap',
      'VIP invitations to Kathmandu scent salons',
    ],
  },
];

export function formatNpr(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-NP')}`;
}

