import type { AdvancedFilters } from '@/types/home/home';

export const emptyAdvancedFilters: AdvancedFilters = {
  sort: 'relevance',
  currency: 'CDF',
  priceMin: '',
  priceMax: '',
  postedWithin: null,
  badge: null,
  region: null,
};

export const countAdvancedFilters = (filters: AdvancedFilters) =>
  [
    filters.sort !== 'relevance',
    filters.currency !== 'CDF',
    filters.priceMin !== '',
    filters.priceMax !== '',
    filters.postedWithin !== null,
    filters.badge !== null,
    filters.region !== null,
  ].filter(Boolean).length;

export const digitsOnly = (value: string) => value.replace(/\D/g, '').slice(0, 12);

export const swapReversedPrices = (filters: AdvancedFilters): AdvancedFilters => {
  if (filters.priceMin === '' || filters.priceMax === '') return filters;
  if (Number(filters.priceMin) <= Number(filters.priceMax)) return filters;
  return { ...filters, priceMin: filters.priceMax, priceMax: filters.priceMin };
};
