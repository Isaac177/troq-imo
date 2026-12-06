import type { ListingFacets } from '@/types/filters/filters';

export type RawParams = Record<string, string | string[] | undefined>;

export const KEPT_ON_CLEAR = ['q', 'sort', 'currency'];

const BASE_KEYS = ['q', 'sort', 'region', 'type', 'price_min', 'price_max', 'currency', 'posted_within', 'badge'];
const BASE_FACETS = ['price', 'posted_within', 'badge'];

export const pickFilters = (raw: RawParams): Record<string, string> => {
  const picked: Record<string, string> = {};
  for (const [key, entry] of Object.entries(raw)) {
    if (key === 'page') continue;
    const value = Array.isArray(entry) ? entry[0] : entry;
    if (value && value.trim()) picked[key] = value.trim();
  }
  return picked;
};

export const pageOf = (raw: RawParams) => {
  const value = Array.isArray(raw.page) ? raw.page[0] : raw.page;
  return Math.max(1, Math.floor(Number(value)) || 1);
};

export const baseParams = (filters: Record<string, string>): Record<string, string> =>
  Object.fromEntries(Object.entries(filters).filter(([key]) => BASE_KEYS.includes(key)));

export const attributeParams = (filters: Record<string, string>, facets: ListingFacets | null): Record<string, string> => {
  const keys = new Set((facets?.filters ?? []).map((filter) => filter.key).filter((key) => !BASE_FACETS.includes(key)));
  return Object.fromEntries(Object.entries(filters).filter(([key]) => keys.has(key) || keys.has(key.replace(/_(min|max)$/, ''))));
};
