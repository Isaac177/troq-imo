import type { AttributeValues } from '@mungini/types';

export type ListingSeed = {
  categoryId: string;
  listingType: string;
  sourceLocale: string;
  title: string;
  description: string;
  regionId: string;
  hideAddress: boolean;
  hidePhone: boolean;
  price: { model?: string | null; cdf?: string | null; maxCdf?: string | null; usd?: string | null; maxUsd?: string | null; period?: string | null; unit?: string | null } | null;
  attributes: AttributeValues;
};

type SeedSource = {
  categoryId?: string | null;
  listingType?: string | null;
  sourceLocale?: string | null;
  title: string;
  description: string;
  regionId?: string | null;
  hideAddress?: boolean | null;
  hidePhone?: boolean | null;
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
  hideAddress: source.hideAddress ?? false,
  hidePhone: source.hidePhone ?? false,
  price: source.price,
  attributes: source.attributes as AttributeValues,
});

export const emptySeed = (language: string): ListingSeed => ({
  categoryId: '', listingType: '', sourceLocale: language, title: '', description: '', regionId: '', hideAddress: false, hidePhone: false, price: null, attributes: {},
});
