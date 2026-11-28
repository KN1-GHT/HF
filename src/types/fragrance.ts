export type EssentialCategory =
  | 'everything'
  | 'new-arrivals'
  | 'best-sellers'
  | 'signature'
  | 'niche';

export type FragranceFamilyId =
  | 'citrus'
  | 'woody'
  | 'floral'
  | 'amber'
  | 'aromatic';

export interface ScentNote {
  name: string;
  color: string;
  accent: string;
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
  badge?: 'NEW' | 'LIMITED' | 'BESTSELLER';
  notes: ScentNote[];
  pyramid: {
    top: string[];
    heart: string[];
    base: string[];
  };
  description: string;
  categories: EssentialCategory[];
  family: FragranceFamilyId;
  featuredSpring?: boolean;
}

export interface FragranceFamilySlide {
  id: FragranceFamilyId;
  label: string;
  title: string;
  description: string;
  ctaLabel: string;
  image: string;
  notes: ScentNote[];
}

export interface MemberTier {
  id: string;
  levelLabel: string;
  name: string;
  subtitle: string;
  isCurrent?: boolean;
  perks: string[];
}

export interface CartItem {
  fragrance: Fragrance;
  quantity: number;
}

