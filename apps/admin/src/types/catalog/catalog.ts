import type { components } from '@mungini/api';

export const CATEGORY_STATUSES = ['ACTIVE', 'RETIRED'] as const;
export const TEMPLATE_STATUSES = ['ACTIVE', 'ARCHIVED'] as const;
export const INVENTORY_MODELS = ['WHOLE_UNIT', 'POOLED_ROOM'] as const;

export const CATEGORY_ICON_NAMES = [
  'BedDouble',
  'BedSingle',
  'Hotel',
  'House',
  'Home',
  'Building2',
  'Tent',
  'TreePalm',
  'Castle',
  'Warehouse',
  'Users',
  'Baby',
  'Crown',
  'Sparkles',
  'Waves',
  'Mountain',
  'Key',
  'DoorOpen',
  'Sofa',
  'Bath',
] as const;

export type CatalogTab = 'categories' | 'templates';
export type CatalogCategory = components['schemas']['CategoryView'];
export type CatalogCategoryInput = components['schemas']['CategoryInput'];
export type CatalogSavedItem = components['schemas']['SavedCatalogItem'];
export type CatalogTemplate = Omit<components['schemas']['TemplateView'], 'accessibility'> & { accessibility: string[] };
export type CatalogTemplateInput = components['schemas']['TemplateInput'];
export type CatalogOwner = components['schemas']['AdminOwnerView'];
export type CatalogCity = components['schemas']['CityView'];
export type CatalogMedia = components['schemas']['PropertyMediaView'] & { url: string | null };

export type CatalogMediaInput = {
  fileName: string;
  mimeType: string;
  contentBase64: string;
  altEn: string;
  altFr: string;
};

export type CatalogMediaUpdate = {
  expectedVersion: number;
  altEn?: string;
  altFr?: string;
  isCover?: boolean;
  sortOrder?: number;
};

export type CatalogPage<Item> = {
  items: Item[];
  total: number;
  page: number;
  pageSize: number;
};

export type RequestResult<Data> = {
  data: Data | null;
  error: string | null;
};

export type CategoryListQuery = {
  search: string;
  status: string;
  page: number;
  pageSize: number;
};

export type TemplateListQuery = {
  ownerId: string;
  search: string;
  status: string;
  categoryCode: string;
  page: number;
  pageSize: number;
};
