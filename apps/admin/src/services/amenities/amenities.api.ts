import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type {
  AdminAmenity,
  AdminAmenityGroup,
  AmenityWriteBody,
  CatalogNames,
  CatalogQuery,
  GroupWriteBody,
  PagedResult,
  RequestResult,
  SavedCatalogItem,
} from '@/types/amenities/amenities';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

const amenityQuery = (query: CatalogQuery) => ({
  locale: query.locale,
  page: query.page,
  pageSize: query.pageSize,
  ...(query.search.trim() ? { search: query.search.trim() } : {}),
  ...(query.status ? { status: query.status } : {}),
  ...(query.groupCode ? { groupCode: query.groupCode } : {}),
});

const groupQuery = (query: CatalogQuery) => ({
  locale: query.locale,
  page: query.page,
  pageSize: query.pageSize,
  ...(query.search.trim() ? { search: query.search.trim() } : {}),
  ...(query.status ? { status: query.status } : {}),
});

export const listAmenities = async (client: SessionClient, query: CatalogQuery): Promise<RequestResult<PagedResult<AdminAmenity>>> => {
  const response = await client.api.GET('/api/admin/amenities', { params: { query: amenityQuery(query) } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listAmenityGroups = async (client: SessionClient, query: CatalogQuery): Promise<RequestResult<PagedResult<AdminAmenityGroup>>> => {
  const response = await client.api.GET('/api/admin/amenity-groups', { params: { query: groupQuery(query) } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createAmenity = async (client: SessionClient, body: AmenityWriteBody): Promise<RequestResult<SavedCatalogItem>> => {
  const response = await client.api.POST('/api/admin/amenities', { body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateAmenity = async (client: SessionClient, code: string, body: AmenityWriteBody): Promise<RequestResult<SavedCatalogItem>> => {
  const response = await client.api.PATCH('/api/admin/amenities/{code}', { params: { path: { code } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createAmenityGroup = async (client: SessionClient, body: GroupWriteBody): Promise<RequestResult<SavedCatalogItem>> => {
  const response = await client.api.POST('/api/admin/amenity-groups', { body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateAmenityGroup = async (client: SessionClient, code: string, body: GroupWriteBody): Promise<RequestResult<SavedCatalogItem>> => {
  const response = await client.api.PATCH('/api/admin/amenity-groups/{code}', { params: { path: { code } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

const amenityName = async (client: SessionClient, locale: string, code: string): Promise<RequestResult<string>> => {
  const response = await client.api.GET('/api/admin/amenities', { params: { query: { locale, search: code, page: 1, pageSize: 100 } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data.items.find((item) => item.code === code)?.name ?? '', error: null };
};

export const getAmenityNames = async (client: SessionClient, code: string): Promise<RequestResult<CatalogNames>> => {
  const [en, fr] = await Promise.all([amenityName(client, 'en', code), amenityName(client, 'fr', code)]);
  if (en.error || fr.error || en.data === null || fr.data === null) return { data: null, error: en.error ?? fr.error };
  return { data: { nameEn: en.data, nameFr: fr.data }, error: null };
};

const groupName = async (client: SessionClient, locale: string, code: string): Promise<RequestResult<string>> => {
  const response = await client.api.GET('/api/admin/amenity-groups', { params: { query: { locale, search: code, page: 1, pageSize: 100 } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data.items.find((item) => item.code === code)?.name ?? '', error: null };
};

export const getAmenityGroupNames = async (client: SessionClient, code: string): Promise<RequestResult<CatalogNames>> => {
  const [en, fr] = await Promise.all([groupName(client, 'en', code), groupName(client, 'fr', code)]);
  if (en.error || en.data === null || fr.error || fr.data === null) return { data: null, error: en.error ?? fr.error };
  return { data: { nameEn: en.data, nameFr: fr.data }, error: null };
};

export const listCities = (client: SessionClient) => client.api.GET('/api/public/cities');
