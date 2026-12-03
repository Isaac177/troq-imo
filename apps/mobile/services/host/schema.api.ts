import type { SessionClient } from '@mungini/session';
import type { CategoryNode, CategorySchema, RegionItem } from '@mungini/types';

export const fetchCategoryTree = (client: SessionClient, language: string) => async (city: string): Promise<CategoryNode[]> => {
  const response = await client.api.GET('/api/public/categories', { params: { query: { city, lang: language } } });
  if (response.error || !response.data) throw new Error('CATEGORIES_UNAVAILABLE');
  return response.data.data as unknown as CategoryNode[];
};

export const fetchCategorySchema = (client: SessionClient, language: string) => async (categoryId: string, city: string): Promise<CategorySchema> => {
  const response = await client.api.GET('/api/public/categories/{categoryId}/schema', { params: { path: { categoryId }, query: { city, lang: language } } });
  if (response.error || !response.data) throw new Error('SCHEMA_UNAVAILABLE');
  return response.data.data as unknown as CategorySchema;
};

export const fetchRegions = async (client: SessionClient, city: string, language: string): Promise<RegionItem[]> => {
  const response = await client.api.GET('/api/public/regions', { params: { query: { city, lang: language } } });
  if (response.error || !response.data) throw new Error('REGIONS_UNAVAILABLE');
  return response.data.data as unknown as RegionItem[];
};

export const fetchAmenityGroups = async (client: SessionClient, language: string): Promise<Record<string, string>> => {
  const response = await client.api.GET('/api/public/amenity-groups', { params: { query: { locale: language, page: 1, pageSize: 100 } } });
  if (response.error || !response.data) throw new Error('AMENITY_GROUPS_UNAVAILABLE');
  return Object.fromEntries(response.data.data.items.filter((item) => item.active).map((group) => [group.code, group.name]));
};

export const fetchLanguages = async (client: SessionClient): Promise<string[]> => {
  const response = await client.api.GET('/api/public/languages');
  if (response.error || !response.data) throw new Error('LANGUAGES_UNAVAILABLE');
  return response.data.data;
};
