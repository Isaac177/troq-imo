import type { ListingType, PriceModel, PricePeriod } from './vocabularies';

export type PriceCurrency = 'CDF' | 'USD';

export type ListingPrice = {
  model: PriceModel;
  cdf: number | null;
  maxCdf: number | null;
  usd?: number | null;
  maxUsd?: number | null;
  period: PricePeriod | null;
  unit: string | null;
};

export type CardAttribute = {
  key: string;
  label: string;
  value: unknown;
  display: string;
};

export type ListingCard = {
  id: string;
  recordNumber: string | number;
  title: string;
  price: ListingPrice;
  categoryId: string;
  categoryPath: string;
  listingType: ListingType;
  cityCode: string;
  regionId: string | null;
  regionName: string | null;
  coverUrl: string | null;
  cardAttributes: CardAttribute[];
  publishedAt: string | null;
  sellerBadge: string | null;
};
