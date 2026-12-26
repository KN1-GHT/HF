export type EssentialCategory =
  | 'everything'
  | 'new-arrivals'
  | 'best-sellers'
  | 'feminine'
  | 'masculine'
  | 'unisex';

export type FragranceFamilyId =
  | 'citrus'
  | 'woody'
  | 'floral'
  | 'amber'
  | 'aromatic';

export interface ScentNote {
  name: string;
  kind: 'citrus' | 'floral' | 'wood' | 'spice' | 'resin' | 'marine' | 'herb' | 'fruit';
}

export interface Fragrance {
  id: string;
  brand: string;
  name: string;
  concentration: string;
  volume: string;
  priceNpr: number;
  image: string;
  notes: ScentNote[];
  pyramid: {
    top: string[];
    heart: string[];
    base: string[];
  };
  description: string;
  categories: EssentialCategory[];
  family: FragranceFamilyId;
}

export interface FragranceFamilySlide {
  id: FragranceFamilyId;
  title: string;
  description: string;
  image: string;
  /** Which side of the photo to keep when it is cropped. */
  imagePosition?: 'left' | 'right';
  notes: ScentNote[];
}

export interface MemberTier {
  id: string;
  levelLabel: string;
  name: string;
  subtitle: string;
  /** Points earned over time that open this tier. */
  minPoints: number;
  /** What one point takes off an order at this tier. */
  pointValueNpr: number;
  perks: string[];
}

export interface CartItem {
  /** The same product with other choices is a separate line. */
  key: string;
  /** The perfume or set, as shown in the bag. */
  product: Pick<Fragrance, 'id' | 'brand' | 'name' | 'image'>;
  sizeId: string;
  sizeLabel: string;
  /** Price of one, for the chosen size. */
  priceNpr: number;
  /** Set for decants. */
  atomizer?: { id: string; label: string; color: string };
  /** Set for a set: the scents in it, by id. */
  scents?: string[];
  /** Set for a Points Bazaar reward: what one costs, paid in points instead of rupees. */
  pointsCost?: number;
  quantity: number;
}

