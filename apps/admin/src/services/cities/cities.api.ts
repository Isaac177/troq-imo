import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { City, CityQuery, CreateCityBody, PagedResult, RequestResult, UpdateCityBody } from '@/types/cities/cities';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listCities = async (client: SessionClient, query: CityQuery): Promise<RequestResult<PagedResult<City>>> => {
  const response = await client.api.GET('/api/admin/cities', {
    params: {
      query: {
        page: query.page,
        pageSize: query.pageSize,
        ...(query.search.trim() ? { q: query.search.trim() } : {}),
        ...(query.active ? { active: query.active === 'true' } : {}),
      },
    },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createCity = async (client: SessionClient, body: CreateCityBody): Promise<RequestResult<City>> => {
  const response = await client.api.POST('/api/admin/cities', { body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateCity = async (client: SessionClient, code: string, body: UpdateCityBody): Promise<RequestResult<City>> => {
  const response = await client.api.PATCH('/api/admin/cities/{code}', { params: { path: { code } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
