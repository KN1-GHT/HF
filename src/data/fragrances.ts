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
    href: '#curated-essentials',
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
  { label: 'Decants', href: '#curated-essentials' },
];

export const SPRING_HIGHLIGHTS: Fragrance[] = [
  {
    id: 'heretic-nosferatu',
    brand: 'HERETIC PARFUM',
    name: 'Nosferatu',
    concentration: 'Eau de Parfum',
    volume: '50 ml',
    priceNpr: 24500,
    image: publicImage('bottle-noir.jpg'),
    badge: 'LIMITED',
    notes: [
      { name: 'Lilac', color: '#E6DDF0', accent: '#7E57A3', kind: 'floral' },
      { name: 'Ambergris', color: '#F3E5CE', accent: '#B07D3C', kind: 'resin' },
      { name: 'Oud', color: '#E9DCCB', accent: '#6E4726', kind: 'wood' },
      { name: 'Vetiver', color: '#E2ECDC', accent: '#4C7A42', kind: 'herb' },
    ],
    pyramid: {
      top: ['Rain Petrichor', 'Pink Pepper', 'Violet Leaf'],
      heart: ['Night-Blooming Lilac', 'Orris Root', 'Cypriol'],
      base: ['Vegan Ambergris', 'Smoked Oud', 'Haitian Vetiver'],
    },
    description:
      'Damp stone, midnight lilac, and botanical smoke sculpted in small apothecary batches.',
    categories: ['everything', 'niche', 'signature'],
    family: 'woody',
    featuredSpring: true,
  },
  {
    id: 'maison-crivelli-hibiscus',
    brand: 'THE HARMONIST',
    name: 'Hypnotizing Fire',
    concentration: 'Extrait de Parfum',
    volume: '50 ml',
    priceNpr: 32000,
    image: publicImage('bottle-amber-gold.jpg'),
    badge: 'NEW',
    notes: [
      { name: 'Pimento', color: '#F8DFD8', accent: '#B5382C', kind: 'spice' },
      { name: 'Patchouli', color: '#E4ECD9', accent: '#4F6F3A', kind: 'herb' },
      { name: 'Vanilla', color: '#FBF1D4', accent: '#C6922B', kind: 'resin' },
      { name: 'Iris', color: '#E8E2F4', accent: '#6852A3', kind: 'floral' },
    ],
    pyramid: {
      top: ['Pimento Berry', 'Clove Bud', 'Bergamot'],
      heart: ['Bulgarian Rose', 'Indonesian Patchouli', 'Praline'],
      base: ['Madagascar Vanilla', 'Opoponax', 'Benzoin'],
    },
    description:
      'Glowing spiced rose and molten benzoin layered over creamy dark patchouli.',
    categories: ['everything', 'new-arrivals', 'niche'],
    family: 'amber',
    featuredSpring: true,
  },
  {
    id: 'thameen-carved-mist',
    brand: 'THAMEEN LONDON',
    name: 'Fanfare',
    concentration: 'Extrait de Parfum',
    volume: '50 ml',
    priceNpr: 28900,
    image: publicImage('bottle-azure.jpg'),
    badge: 'NEW',
    notes: [
      { name: 'Neroli', color: '#DCE8F5', accent: '#2C5C8F', kind: 'marine' },
      { name: 'Bergamot', color: '#D8F0F0', accent: '#227C85', kind: 'citrus' },
      { name: 'Juniper', color: '#E2EBDF', accent: '#456B45', kind: 'herb' },
      { name: 'Cedar', color: '#EAE2DA', accent: '#5D4838', kind: 'wood' },
    ],
    pyramid: {
      top: ['Calabrian Bergamot', 'Bitter Neroli', 'Lemon Zest'],
      heart: ['Rosemary', 'Juniper Berry', 'Vermouth Accord'],
      base: ['Atlas Cedar', 'Vetiver', 'White Musk'],
    },
    description:
      'Crisp citrus mist and mountain juniper echoing crisp Himalayan morning air.',
    categories: ['everything', 'new-arrivals', 'niche'],
    family: 'citrus',
    featuredSpring: true,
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
      { name: 'Cypress', color: '#E2ECDC', accent: '#4C7A42', kind: 'herb' },
      { name: 'Nutmeg', color: '#F3E5CE', accent: '#A66E2E', kind: 'spice' },
      { name: 'Thyme', color: '#EFE6D2', accent: '#8B6E3B', kind: 'herb' },
      { name: 'Hinoki', color: '#E9DCCB', accent: '#6E4726', kind: 'wood' },
    ],
    pyramid: {
      top: ['Japanese Cedar', 'Lemon Peel', 'Pine Needle'],
      heart: ['Nutmeg', 'Wild Thyme', 'Cypress'],
      base: ['Hinoki Wood', 'Olibanum', 'Elemi'],
    },
    description:
      'Sacred temple woods and crushed pine needles steeped in warm resinous incense.',
    categories: ['everything', 'best-sellers', 'niche'],
    family: 'woody',
    featuredSpring: true,
  },
  {
    id: 'harmonist-sun-force',
    brand: 'THE HARMONIST',
    name: 'Sun Force',
    concentration: 'Parfum',
    volume: '50 ml',
    priceNpr: 31500,
    image: publicImage('bottle-amber-gold.jpg'),
    badge: 'NEW',
    notes: [
      { name: 'Saffron', color: '#F8DFD8', accent: '#B5382C', kind: 'spice' },
      { name: 'Cardamom', color: '#E4ECD9', accent: '#4F6F3A', kind: 'spice' },
      { name: 'Pomelo', color: '#FBF1D4', accent: '#D09B26', kind: 'citrus' },
      { name: 'Vetiver', color: '#E8E2F4', accent: '#6852A3', kind: 'herb' },
    ],
    pyramid: {
      top: ['Pink Pomelo', 'Bulgarian Rose', 'Hawaiian Saffron'],
      heart: ['Cardamom', 'Incense', 'Honeycomb'],
      base: ['Sandalwood', 'Haitian Vetiver', 'Benzoin'],
    },
    description:
      'Radiant golden citrus wrapped in Himalayan saffron, cardamom, and sandalwood.',
    categories: ['everything', 'new-arrivals', 'signature'],
    family: 'citrus',
    featuredSpring: true,
  },
];

export const CURATED_ESSENTIALS: Fragrance[] = [
  {
    id: 'versace-bright-crystal',
    brand: 'VERSACE',
    name: 'Bright Crystal',
    concentration: 'Eau de Toilette',
    volume: '90 ml',
    priceNpr: 14800,
    image: publicImage('bottle-crystal-pink.jpg'),
    notes: [
      { name: 'Yuzu', color: '#F2DCE0', accent: '#A8485C', kind: 'fruit' },
      { name: 'Peony', color: '#F7DFEC', accent: '#BF4E82', kind: 'floral' },
      { name: 'Pomegranate', color: '#F6E5CF', accent: '#BC772B', kind: 'fruit' },
      { name: 'Magnolia', color: '#F4DFEA', accent: '#9E4C7C', kind: 'floral' },
    ],
    pyramid: {
      top: ['Iced Yuzu', 'Pomegranate', 'Water Accord'],
      heart: ['Peony', 'Magnolia', 'Lotus Blossom'],
      base: ['Acajou Wood', 'Vegetal Amber', 'Musk'],
    },
    description:
      'Luminous frosted yuzu and velvety pink peony for effortless daytime radiance.',
    categories: ['everything', 'best-sellers', 'signature'],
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
    badge: 'NEW',
    notes: [
      { name: 'Jasmine', color: '#F3EFEA', accent: '#8F8272', kind: 'floral' },
      { name: 'Saffron', color: '#EAE6E1', accent: '#5D534B', kind: 'spice' },
      { name: 'Passionfruit', color: '#F8E7CE', accent: '#C67B27', kind: 'fruit' },
      { name: 'Oud', color: '#EFE0CA', accent: '#7D5426', kind: 'wood' },
    ],
    pyramid: {
      top: ['Passionfruit', 'Turkish Rose', 'Saffron'],
      heart: ['Agarwood (Oud)', 'Indonesian Patchouli', 'Benzoin'],
      base: ['Cistus Labdanum', 'Leather', 'Vanilla'],
    },
    description:
      'Vibrant tropical passionfruit colliding with deep smoky oud and dark leather.',
    categories: ['everything', 'new-arrivals', 'niche'],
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
    badge: 'NEW',
    notes: [
      { name: 'Lavender', color: '#ECE8F3', accent: '#6B5997', kind: 'floral' },
      { name: 'Fir Balsam', color: '#E4EDE2', accent: '#487444', kind: 'herb' },
      { name: 'Bergamot', color: '#FBF0D3', accent: '#C69023', kind: 'citrus' },
      { name: 'Oud', color: '#F6DDD9', accent: '#9B3438', kind: 'wood' },
    ],
    pyramid: {
      top: ['Calabrian Bergamot', 'Highland Lavender'],
      heart: ['Fir Balsam', 'Saffron', 'Nutmeg'],
      base: ['Natural Agarwood', 'Patchouli', 'Musk'],
    },
    description:
      'Magnetic balsamic fir and crisp bergamot anchored by commanding natural oud.',
    categories: ['everything', 'new-arrivals', 'niche', 'signature'],
    family: 'aromatic',
  },
  {
    id: 'byredo-gypsy-water',
    brand: 'BYREDO',
    name: 'Gypsy Water',
    concentration: 'Eau de Parfum',
    volume: '100 ml',
    priceNpr: 29500,
    image: publicImage('bottle-azure.jpg'),
    notes: [
      { name: 'Juniper', color: '#E7ECE4', accent: '#56724D', kind: 'herb' },
      { name: 'Incense', color: '#EFE6D8', accent: '#8F714A', kind: 'resin' },
      { name: 'Orris', color: '#EBEBF2', accent: '#656995', kind: 'floral' },
      { name: 'Pine', color: '#E2E9F5', accent: '#3F5D99', kind: 'wood' },
    ],
    pyramid: {
      top: ['Bergamot', 'Juniper Berries', 'Pepper'],
      heart: ['Incense', 'Pine Needles', 'Orris'],
      base: ['Amber', 'Vanilla', 'Sandalwood'],
    },
    description:
      'Fresh earth, pine needles, and luminous incense over creamy sandalwood.',
    categories: ['everything', 'best-sellers', 'signature'],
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
    badge: 'BESTSELLER',
    notes: [
      { name: 'Mandora', color: '#F9E1DD', accent: '#B83D32', kind: 'citrus' },
      { name: 'Amber', color: '#F3E5D5', accent: '#9B6532', kind: 'resin' },
      { name: 'Rose', color: '#F6DFE6', accent: '#AC3657', kind: 'floral' },
      { name: 'Patchouli', color: '#EAE5DF', accent: '#625245', kind: 'herb' },
    ],
    pyramid: {
      top: ['Mandora', 'Pink Pepper', 'Bergamot'],
      heart: ['Lilac', 'Rose', 'Violet'],
      base: ['Patchouli', 'Amber'],
    },
    description:
      'Golden citrus and velvet lilac warmed by rich patchouli and sensual amber.',
    categories: ['everything', 'best-sellers', 'signature'],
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
      { name: 'Iris', color: '#F4F1EC', accent: '#8E8374', kind: 'floral' },
      { name: 'Lily', color: '#E9EFE4', accent: '#587948', kind: 'floral' },
      { name: 'Apricot', color: '#F8ECD3', accent: '#B7882D', kind: 'fruit' },
      { name: 'Musk', color: '#EFEAE5', accent: '#75685F', kind: 'resin' },
    ],
    pyramid: {
      top: ['Calabrian Bergamot', 'Sweet Pea'],
      heart: ['Damask Rose', 'Peony', 'Iris'],
      base: ['White Musk', 'Soft Cedar'],
    },
    description:
      'A tender bouquet of freshly cut Damask roses, silk peony, and airy white musk.',
    categories: ['everything', 'best-sellers', 'signature'],
    family: 'floral',
  },
];

export const FRAGRANCE_FAMILIES: FragranceFamilySlide[] = [
  {
    id: 'citrus',
    label: 'FRAGRANCE FAMILY',
    title: 'CITRUS',
    description:
      'Bright, zesty, and uplifting. Citrus scents burst with crisp energy, pairing sunlit Mediterranean bergamot, bitter neroli, and yuzu peel with aromatic herbs for effortless clarity.',
    ctaLabel: 'EXPLORE CITRUS',
    image: publicImage('family-citrus.jpg'),
    notes: [
      { name: 'Bergamot', color: '#F9E6CD', accent: '#B76F25', kind: 'citrus' },
      { name: 'Petitgrain', color: '#E3EEDB', accent: '#437338', kind: 'herb' },
      { name: 'Yuzu', color: '#FBF0CB', accent: '#BA8B1E', kind: 'citrus' },
      { name: 'Mandarin', color: '#FBE6D0', accent: '#C66B22', kind: 'citrus' },
      { name: 'Lemon', color: '#FBF3CC', accent: '#AE9018', kind: 'citrus' },
      { name: 'Lime', color: '#E4F1D7', accent: '#4B822D', kind: 'citrus' },
    ],
  },
  {
    id: 'woody',
    label: 'FRAGRANCE FAMILY',
    title: 'WOODY',
    description:
      'Grounded, meditative, and richly textured. Himalayan cedar, sacred hinoki, smoked vetiver, and creamy sandalwood anchor compositions with timeless depth.',
    ctaLabel: 'EXPLORE WOODY',
    image: publicImage('hero-spring.jpg'),
    notes: [
      { name: 'Cedarwood', color: '#EDE1D4', accent: '#7B4E2B', kind: 'wood' },
      { name: 'Hinoki', color: '#E5EBDF', accent: '#4C6F41', kind: 'wood' },
      { name: 'Vetiver', color: '#E2ECDC', accent: '#3F6E3C', kind: 'herb' },
      { name: 'Sandalwood', color: '#F3E5CE', accent: '#9B6B32', kind: 'wood' },
      { name: 'Cypress', color: '#E0ECE4', accent: '#3B6E52', kind: 'herb' },
      { name: 'Oud', color: '#EAE0DC', accent: '#5D3D36', kind: 'wood' },
    ],
  },
  {
    id: 'floral',
    label: 'FRAGRANCE FAMILY',
    title: 'FLORAL',
    description:
      'Luminous, expressive, and endlessly nuanced. From dew-kissed Damask rose and night-blooming lilac to velvety iris butter and magnolia.',
    ctaLabel: 'EXPLORE FLORAL',
    image: publicImage('hero-spring.jpg'),
    notes: [
      { name: 'Rose', color: '#F6DFE6', accent: '#AC3657', kind: 'floral' },
      { name: 'Peony', color: '#F7DFEC', accent: '#BF4E82', kind: 'floral' },
      { name: 'Iris', color: '#E8E2F4', accent: '#6852A3', kind: 'floral' },
      { name: 'Jasmine', color: '#F5EFE8', accent: '#8E7D6A', kind: 'floral' },
      { name: 'Lilac', color: '#EDE4F5', accent: '#7B54A4', kind: 'floral' },
      { name: 'Neroli', color: '#FBF1D4', accent: '#C6922B', kind: 'floral' },
    ],
  },
  {
    id: 'amber',
    label: 'FRAGRANCE FAMILY',
    title: 'AMBER & OUD',
    description:
      'Opulent, warm, and intoxicating. Molten benzoin, spiced Himalayan saffron, Madagascar vanilla, and resinous agarwood built for unforgettable sillage.',
    ctaLabel: 'EXPLORE AMBER',
    image: publicImage('family-citrus.jpg'),
    notes: [
      { name: 'Saffron', color: '#F8DFD8', accent: '#B5382C', kind: 'spice' },
      { name: 'Ambergris', color: '#F3E5CE', accent: '#B07D3C', kind: 'resin' },
      { name: 'Oud', color: '#E9DCCB', accent: '#6E4726', kind: 'wood' },
      { name: 'Vanilla', color: '#FBF1D4', accent: '#C6922B', kind: 'resin' },
      { name: 'Labdanum', color: '#EFE0CA', accent: '#7D5426', kind: 'resin' },
      { name: 'Cardamom', color: '#E4ECD9', accent: '#4F6F3A', kind: 'spice' },
    ],
  },
  {
    id: 'aromatic',
    label: 'FRAGRANCE FAMILY',
    title: 'AROMATIC',
    description:
      'Crisp, invigorating, and modern. Alpine lavender, crushed juniper berry, fir balsam, and wild thyme evoke high-altitude clarity.',
    ctaLabel: 'EXPLORE AROMATIC',
    image: publicImage('hero-spring.jpg'),
    notes: [
      { name: 'Lavender', color: '#ECE8F3', accent: '#6B5997', kind: 'floral' },
      { name: 'Juniper', color: '#E2EBDF', accent: '#456B45', kind: 'herb' },
      { name: 'Thyme', color: '#EFE6D2', accent: '#8B6E3B', kind: 'herb' },
      { name: 'Rosemary', color: '#E2ECDC', accent: '#4C7A42', kind: 'herb' },
      { name: 'Fir Balsam', color: '#E4EDE2', accent: '#487444', kind: 'herb' },
      { name: 'Sage', color: '#E5EDE7', accent: '#4B7058', kind: 'herb' },
    ],
  },
];

export const ESSENTIAL_TABS: { id: EssentialCategory; label: string }[] = [
  { id: 'everything', label: 'EVERYTHING' },
  { id: 'new-arrivals', label: 'NEW ARRIVALS' },
  { id: 'best-sellers', label: 'BEST SELLERS' },
  { id: 'signature', label: 'SIGNATURE' },
  { id: 'niche', label: 'NICHE' },
];

export const MEMBER_TIERS: MemberTier[] = [
  {
    id: 'top-note',
    levelLabel: 'LEVEL 1 COLLECTION',
    name: 'The Explorer',
    subtitle: '0 – 1,000 points',
    isCurrent: true,
    perks: [
      'Welcome 2ml decant credit',
      'Early access to seasonal drops',
      'Dedicated fragrance care support',
    ],
  },
  {
    id: 'middle-note',
    levelLabel: 'LEVEL 2 COLLECTION',
    name: 'The Curator',
    subtitle: '1,001 – 3,500 points',
    perks: [
      'Everything in The Explorer',
      'Complimentary express delivery across Nepal',
      'Two curated discovery samples per order',
    ],
  },
  {
    id: 'base-note',
    levelLabel: 'LEVEL 3 COLLECTION',
    name: 'The Connoisseur',
    subtitle: '3,501 – 7,500 points',
    perks: [
      'Everything in The Curator',
      'Private scent wardrobe consultation',
      'Priority allocation on limited niche releases',
    ],
  },
  {
    id: 'sillage',
    levelLabel: 'LEVEL 4 COLLECTION',
    name: 'The Inner Circle',
    subtitle: '7,501+ points',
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

