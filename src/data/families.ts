import type { FragranceFamilyId } from '../types/fragrance';

/** More about each family, for the Fragrance Family page and the guide. */
export interface FamilyDetails {
  /** A few words on how it feels to wear. */
  mood: string;
  character: string;
  /** 1 to 5: how strongly it projects and how long it lasts, on average. */
  intensity: number;
  seasons: string;
  occasions: string;
  /** Families it pairs well with, for layering. */
  pairsWith: FragranceFamilyId[];
  tip: string;
}

export const FAMILY_DETAILS: Record<FragranceFamilyId, FamilyDetails> = {
  citrus: {
    mood: 'Bright, clean, awake',
    character:
      'Citrus notes come from the peel of the fruit, pressed for its oil. They are the first thing you smell and the first to fade, which is why citrus scents feel so fresh: sparkling for the first hour, then settling onto soft woods or musk.',
    intensity: 2,
    seasons: 'Spring and summer, and the hottest days of the monsoon',
    occasions: 'Daytime, the office, travel and the gym',
    pairsWith: ['aromatic', 'woody'],
    tip: 'Spray a little more often rather than a lot at once. A small decant in your bag keeps the brightness going all day.',
  },
  woody: {
    mood: 'Calm, grounded, quietly confident',
    character:
      'Woods form the base of most perfumes and are the backbone of this family: dry cedar, creamy sandalwood, smoky vetiver and, at its richest, oud. They last for hours and sit close to the skin, warming as the day goes on.',
    intensity: 4,
    seasons: 'Autumn and winter, and cool evenings all year',
    occasions: 'Work, dinners and every day you want to feel composed',
    pairsWith: ['citrus', 'amber', 'aromatic'],
    tip: 'Woods carry other families well. Wear one underneath a citrus or floral to make it last longer.',
  },
  floral: {
    mood: 'Romantic, expressive, luminous',
    character:
      'The largest family in perfumery. A single flower such as rose or jasmine can be the whole story, or many flowers can form a bouquet. Modern florals are often cut with musk, fruit or woods so they feel airy rather than powdery.',
    intensity: 3,
    seasons: 'Spring above all, and summer evenings',
    occasions: 'Weddings, dates, celebrations and bright days',
    pairsWith: ['woody', 'amber'],
    tip: 'Spray on pulse points and let it dry without rubbing. Rubbing crushes the delicate top notes of a flower.',
  },
  amber: {
    mood: 'Warm, rich, unforgettable',
    character:
      'Also called oriental. Resins such as benzoin and labdanum, vanilla, spices like saffron and cardamom, and agarwood build scents that glow on the skin and leave a trail behind you. They are the strongest and longest-lasting of the families.',
    intensity: 5,
    seasons: 'Winter and the festival season',
    occasions: 'Evenings, Dashain and Tihar gatherings, special nights out',
    pairsWith: ['woody', 'floral'],
    tip: 'One or two sprays are enough. In warm rooms these scents grow, so start lightly.',
  },
  aromatic: {
    mood: 'Crisp, herbal, energising',
    character:
      'Herbs and conifers: lavender, rosemary, sage, juniper and fir. Aromatics feel like mountain air and are the heart of many classic fougères, often lifted by citrus and grounded with moss or woods.',
    intensity: 3,
    seasons: 'All year, best in spring and autumn',
    occasions: 'Mornings, the office, walks and weekends away',
    pairsWith: ['citrus', 'woody'],
    tip: 'Aromatics suit clothes as well as skin. A spray on a scarf lasts for days.',
  },
};
