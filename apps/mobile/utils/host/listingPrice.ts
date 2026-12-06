import type { ListingPrice, PriceModel, PricePeriod } from '@mungini/types';
import type { HostPostCreateBody } from '@/types/host/posts';

type PriceView = { model?: string | null; cdf?: string | null; maxCdf?: string | null; usd?: string | null; maxUsd?: string | null; period?: string | null; unit?: string | null };

const amount = (value: string | null | undefined) => {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

export const priceFromView = (view: PriceView | null | undefined): ListingPrice | null => {
  if (!view || !view.model) return null;
  return {
    model: view.model as PriceModel,
    cdf: amount(view.cdf),
    maxCdf: amount(view.maxCdf),
    usd: amount(view.usd),
    maxUsd: amount(view.maxUsd),
    period: (view.period || null) as PricePeriod | null,
    unit: view.unit || null,
  };
};

export const priceBody = (price: ListingPrice | null): HostPostCreateBody['price'] => {
  if (!price) return { model: '' };
  return {
    model: price.model,
    ...(price.cdf !== null ? { cdf: String(price.cdf) } : {}),
    ...(price.maxCdf !== null ? { maxCdf: String(price.maxCdf) } : {}),
    ...(price.usd !== null && price.usd !== undefined ? { usd: String(price.usd) } : {}),
    ...(price.maxUsd !== null && price.maxUsd !== undefined ? { maxUsd: String(price.maxUsd) } : {}),
    ...(price.period ? { period: price.period } : {}),
    ...(price.unit ? { unit: price.unit } : {}),
  };
};
