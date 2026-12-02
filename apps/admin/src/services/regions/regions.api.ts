import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { CreateRegionBody, PagedResult, Region, RegionCity, RegionQuery, RequestResult, UpdateRegionBody } from '@/types/regions/regions';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listRegions = async (client: SessionClient, query: RegionQuery): Promise<RequestResult<PagedResult<Region>>> => {
  const response = await client.api.GET('/api/admin/regions', {
    params: {
      query: {
        page: query.page,
        pageSize: query.pageSize,
        ...(query.search.trim() ? { q: query.search.trim() } : {}),
        ...(query.city ? { city: query.city } : {}),
        ...(query.level ? { level: query.level } : {}),
        ...(query.active ? { active: query.active === 'true' } : {}),
      },
    },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createRegion = async (client: SessionClient, body: CreateRegionBody): Promise<RequestResult<Region>> => {
  const response = await client.api.POST('/api/admin/regions', { body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateRegion = async (client: SessionClient, id: string, body: UpdateRegionBody): Promise<RequestResult<Region>> => {
  const response = await client.api.PATCH('/api/admin/regions/{regionId}', { params: { path: { regionId: id } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listRegionCities = async (client: SessionClient): Promise<RequestResult<PagedResult<RegionCity>>> => {
  const response = await client.api.GET('/api/admin/cities', { params: { query: { page: 1, pageSize: 100 } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listParentRegions = async (client: SessionClient, city: string, level: string, search: string): Promise<RequestResult<PagedResult<Region>>> => {
  const response = await client.api.GET('/api/admin/regions', {
    params: { query: { city, level, active: true, page: 1, pageSize: 100, ...(search.trim() ? { q: search.trim() } : {}) } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listCityRegions = async (client: SessionClient, city: string): Promise<RequestResult<Region[]>> => {
  const items: Region[] = [];
  for (let page = 1; ; page += 1) {
    const result = await listRegions(client, { city, level: '', active: '', search: '', page, pageSize: 100 });
    if (!result.data) return { data: null, error: result.error };
    items.push(...result.data.items);
    if (result.data.items.length === 0 || items.length >= result.data.total) return { data: items, error: null };
  }
};
