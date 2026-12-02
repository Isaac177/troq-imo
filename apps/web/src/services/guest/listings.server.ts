import type { components } from '@mungini/api';
import { apiBaseUrl } from '@/env';

export type ListingCard = components['schemas']['ListingCard'];
export type CategoryNode = components['schemas']['CategoryNode'];
export type ListingDetail = components['schemas']['PublicListingDetail'];
export type ListingFacetResponse = components['schemas']['FacetResponse'];
export type ListingPage = { items: ListingCard[]; total: number; page: number; pageSize: number };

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

export const listListings = (city: string, params: Record<string, string>, page: number, pageSize: number, language: string) =>
  load<ListingPage>(`/api/public/listings?${new URLSearchParams({ ...params, page: String(page), pageSize: String(pageSize), lang: language }).toString()}`, city);

export const getCategoryTree = (city: string, language: string) =>
  load<CategoryNode[]>(`/api/public/categories?${new URLSearchParams({ lang: language }).toString()}`, city);

export const getListing = (city: string, listingId: string, language: string) =>
  load<ListingDetail>(`/api/public/listings/${encodeURIComponent(listingId)}?${new URLSearchParams({ lang: language }).toString()}`, city);

export const getListingFacets = (city: string, params: Record<string, string>, language: string) =>
  load<ListingFacetResponse>(`/api/public/listings/facets?${new URLSearchParams({ ...params, lang: language }).toString()}`, city);
