import data from './catalogue.json' with { type: 'json' };

export interface Size {
  id: string;
  label: string;
  priceNpr: number;
  isDecant: boolean;
}

export interface Perfume {
  id: string;
  name: string;
  sizes: Size[];
}

const perfumes = new Map<string, Perfume>(data.perfumes.map((perfume) => [perfume.id, perfume]));
const atomizers = new Map(data.atomizers.map(({ id, label }) => [id, label]));

export const findPerfume = (id: string) => perfumes.get(id);
export const findAtomizerLabel = (id: string) => atomizers.get(id);
