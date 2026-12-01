import { cache } from 'react';
import type { components } from '@mungini/api';
import { apiBaseUrl } from '@/env';
import type { OfferFacets } from '@/types/filters/filters';

export type PublicOfferItem = components['schemas']['PublicOfferItem'];
export type PublicOfferDetail = components['schemas']['PublicOfferDetail'];
export type PublicOfferPage = components['schemas']['Envelope_Page_PublicOfferItem']['data'];
export type PublicProduct = components['schemas']['ProductView'];

const base = apiBaseUrl.replace(/\/$/, '');

export const load = async <T>(path: string, city: string): Promise<T | null> => {
  try {
    const response = await fetch(`${base}${path}`, { headers: { 'x-city': city }, cache: 'no-store' });
    if (!response.ok) return null;
    const body = (await response.json()) as { data?: T };
    return body.data ?? null;
  } catch {
    return null;
  }
};

const queryOf = (params: Record<string, string>, extra: Record<string, string> = {}) => new URLSearchParams({ ...params, ...extra }).toString();

export const listOffers = (city: string, params: Record<string, string>, page: number, pageSize: number) =>
  load<PublicOfferPage>(`/api/public/offers?${queryOf(params, { page: String(page), pageSize: String(pageSize) })}`, city);

export const getFacets = (city: string, params: Record<string, string>) => load<OfferFacets>(`/api/public/offers/facets?${queryOf(params)}`, city);

export const getOffer = (city: string, offerId: string) => load<PublicOfferDetail>(`/api/public/offers/${encodeURIComponent(offerId)}`, city);

export const getPublicProduct = cache((city: string) => load<PublicProduct>('/api/public/product', city));


export type PublicAmenity = { code: string; name: string; groupCode: string; icon: string };

export const listPublicAmenities = async (city: string, locale: string): Promise<PublicAmenity[]> => {
  const data = await load<{ items: PublicAmenity[] }>(`/api/public/amenities?locale=${locale}&page=1&pageSize=100`, city);
  return data?.items ?? [];
};
