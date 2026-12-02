import type { components } from '@mungini/api';
import type { ImageDraft } from '@/types/catalogImages/catalogImages';

export type AdminCategory = components['schemas']['AdminCategoryItem'];
export type AdminCategoryDetail = components['schemas']['AdminCategoryDetail'];
export type CategoryTranslation = components['schemas']['CategoryTranslationView'];
export type CategoryWriteTranslation = components['schemas']['CategoryTranslationInput'];
export type CreateCategoryBody = components['schemas']['CreateCategoryInput'];
export type UpdateCategoryBody = components['schemas']['UpdateCategoryInput'];
export type CityToggle = components['schemas']['CityToggleInput'];
export type CategoryCity = components['schemas']['PublicCityView'];

export type RequestResult<T> = { data: T | null; error: string | null };
export type PagedResult<T> = { items: T[]; total: number; page: number; pageSize: number };

export type CategoryStatus = 'ACTIVE' | 'HIDDEN' | 'RETIRED';
export const CATEGORY_STATUSES: CategoryStatus[] = ['ACTIVE', 'HIDDEN', 'RETIRED'];
export const EDITABLE_STATUSES: CategoryStatus[] = ['ACTIVE', 'HIDDEN'];
export const DEFAULT_LOCALE = 'en';

export type CategoryFilters = {
  parentId: string;
  search: string;
  status: string;
  page: number;
};

export type CategoryListQuery = {
  locale: string;
  parentId: string;
  flat?: boolean;
  search: string;
  status: string;
  page: number;
  pageSize: number;
};

export type CategoryCrumb = { id: string; name: string };

export type TranslationDraft = {
  name: string;
  shortName: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
};

export type CategoryDraft = ImageDraft & {
  id: string | null;
  parentId: string | null;
  version: number;
  slug: string;
  slugTouched: boolean;
  icon: string;
  status: CategoryStatus;
  translations: Record<string, TranslationDraft>;
};

export const CATEGORY_ERROR_CODES = [
  'FORBIDDEN',
  'PERMISSION_MISSING',
  'CATEGORY_NOT_FOUND',
  'CATEGORY_SLUG_TAKEN',
  'CATEGORY_HAS_CHILDREN',
  'CATEGORY_INVALID_FIELD',
  'CATEGORY_VERSION_CONFLICT',
  'CITY_NOT_FOUND',
] as const;
