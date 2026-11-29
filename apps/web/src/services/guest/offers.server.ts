import type { components } from '@mungini/api';
import { apiBaseUrl } from '@/env';

export type PublicOfferItem = components['schemas']['PublicOfferItem'];
export type PublicOfferDetail = components['schemas']['PublicOfferDetail'];
export type PublicOfferPage = components['schemas']['Envelope_Page_PublicOfferItem']['data'];
export type PublicProduct = components['schemas']['ProductView'];

export type OfferFilters = { page: number; pageSize: number; offerKind: string; propertyType: string; q: string; bedroomsMin: string };

const base = apiBaseUrl.replace(/\/$/, '');

const load = async <T>(path: string, city: string): Promise<T | null> => {
  try {
    const response = await fetch(`${base}${path}`, { headers: { 'x-city': city }, next: { revalidate: 60 } });
    if (!response.ok) return null;
    const body = (await response.json()) as { data?: T };
    return body.data ?? null;
  } catch {
    return null;
  }
};

export const listOffers = (city: string, filters: OfferFilters) => {
  const query = new URLSearchParams({ page: String(filters.page), pageSize: String(filters.pageSize) });
  if (filters.offerKind) query.set('offerKind', filters.offerKind);
  if (filters.propertyType) query.set('propertyType', filters.propertyType);
  if (filters.q.trim()) query.set('q', filters.q.trim());
  if (filters.bedroomsMin) query.set('bedroomsMin', filters.bedroomsMin);
  return load<PublicOfferPage>(`/api/public/offers?${query.toString()}`, city);
};

export const getOffer = (city: string, offerId: string) => load<PublicOfferDetail>(`/api/public/offers/${encodeURIComponent(offerId)}`, city);

export const getPublicProduct = (city: string) => load<PublicProduct>('/api/public/product', city);
