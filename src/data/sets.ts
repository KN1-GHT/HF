/** A box the shopper fills with scents of their choice, for one price. */
export interface ScentSet {
  id: string;
  brand: string;
  name: string;
  image: string;
  /** How many scents go in the box. The same one may be chosen twice. */
  picks: number;
  /** Size of each decant in the box. */
  sizeId: string;
  sizeLabel: string;
  priceNpr: number;
  scents: { id: string; name: string; color: string }[];
}

export const NEW_YEAR_SET: ScentSet = {
  id: 'mykonos-new-year-set',
  brand: 'MYKONOS',
  name: 'New Year Set',
  image: `${import.meta.env.BASE_URL}images/new-year-set.webp`,
  picks: 5,
  sizeId: '5ml',
  sizeLabel: '5 ml',
  priceNpr: 5000,
  scents: [
    { id: 'mykonos-senja', name: 'Senja', color: '#1D4E89' },
    { id: 'mykonos-inferno', name: 'Inferno', color: '#17181B' },
    { id: 'mykonos-marbella', name: 'Marbella', color: '#E3A7A0' },
    { id: 'mykonos-inception', name: 'Inception', color: '#3A3B40' },
    { id: 'mykonos-imperium', name: 'Imperium', color: '#2A63A8' },
  ],
};
