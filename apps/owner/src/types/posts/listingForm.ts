import type { AttributeValues } from '@mungini/types';

export type ListingSeed = {
  categoryId: string;
  listingType: string;
  sourceLocale: string;
  title: string;
  description: string;
  regionId: string;
  price: { model?: string | null; cdf?: string | null; maxCdf?: string | null; period?: string | null; unit?: string | null } | null;
  attributes: AttributeValues;
};

type SeedSource = {
  categoryId?: string | null;
  listingType?: string | null;
  sourceLocale?: string | null;
  title: string;
  description: string;
  regionId?: string | null;
  price: ListingSeed['price'];
  attributes: object;
};

export const seedFrom = (source: SeedSource, language: string): ListingSeed => ({
  categoryId: source.categoryId ?? '',
  listingType: source.listingType ?? '',
  sourceLocale: source.sourceLocale ?? language,
  title: source.title,
  description: source.description,
  regionId: source.regionId ?? '',
  price: source.price,
  attributes: source.attributes as AttributeValues,
});

export const emptySeed = (language: string): ListingSeed => ({
  categoryId: '', listingType: '', sourceLocale: language, title: '', description: '', regionId: '', price: null, attributes: {},
});
