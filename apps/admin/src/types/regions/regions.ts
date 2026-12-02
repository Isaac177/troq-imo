import type { components } from '@mungini/api';

export type Region = components['schemas']['AdminRegionView'];
export type RegionCity = components['schemas']['AdminCityView'];
export type CreateRegionBody = components['schemas']['CreateRegionInput'];
export type UpdateRegionBody = components['schemas']['UpdateRegionInput'];

export type RequestResult<T> = { data: T | null; error: string | null };
export type PagedResult<T> = { items: T[]; total: number; page: number; pageSize: number };

export const REGION_LEVELS = ['CITY', 'COMMUNE', 'NEIGHBORHOOD'] as const;
export const CREATABLE_LEVELS = ['COMMUNE', 'NEIGHBORHOOD'] as const;
export type RegionLevel = (typeof REGION_LEVELS)[number];

export type RegionDraft = {
  id: string | null;
  cityCode: string;
  level: string;
  parentId: string;
  slug: string;
  slugTouched: boolean;
  nameEn: string;
  nameFr: string;
  position: string;
  active: boolean;
  lat: string;
  lon: string;
  aliases: string[];
  aliasInput: string;
};

export type RegionQuery = { city: string; level: string; active: string; search: string; page: number; pageSize: number };

export const REGION_ERROR_CODES = [
  'FORBIDDEN',
  'PERMISSION_MISSING',
  'REGION_NOT_FOUND',
  'REGION_CITY_MISMATCH',
  'REGION_SLUG_TAKEN',
  'REGION_FIELD_INVALID',
  'REGION_LEVEL_INVALID',
  'REGION_PARENT_INVALID',
  'CITY_NOT_FOUND',
] as const;
