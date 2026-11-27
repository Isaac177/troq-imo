import type { components } from '@mungini/api';

export type AdminAmenity = components['schemas']['Amenity'];
export type AdminAmenityGroup = components['schemas']['AmenityGroup'];
export type AmenityWriteBody = components['schemas']['AmenityWrite'];
export type GroupWriteBody = components['schemas']['GroupWrite'];
export type SavedCatalogItem = components['schemas']['SavedCatalogItem'];

export type RequestResult<T> = { data: T | null; error: string | null };
export type PagedResult<T> = { items: T[]; total: number; page: number; pageSize: number };

export type CatalogTab = 'amenities' | 'groups';

export type CatalogFilters = {
  tab: CatalogTab;
  search: string;
  status: string;
  group: string;
  page: number;
};

export type CatalogQuery = {
  locale: string;
  search: string;
  status: string;
  groupCode?: string;
  page: number;
  pageSize: number;
};

export type AmenityDraft = {
  kind: CatalogTab;
  code: string | null;
  nameEn: string;
  nameFr: string;
  groupCode: string;
  icon: string;
  sortOrder: string;
  active: boolean;
};

export type CatalogNames = { nameEn: string; nameFr: string };

export const CATALOG_STATUSES = ['ACTIVE', 'RETIRED'] as const;

export const CATALOG_ERROR_CODES = [
  'FORBIDDEN',
  'PERMISSION_MISSING',
  'AMENITY_NAME_INVALID',
  'AMENITY_CODE_INVALID',
  'AMENITY_ICON_INVALID',
  'AMENITY_CODE_EXHAUSTED',
  'AMENITY_GROUP_NOT_FOUND',
  'AMENITY_NOT_FOUND',
] as const;
