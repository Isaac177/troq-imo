import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { PagedResult, PropertyType, PropertyTypeBody, PropertyTypeQuery, RequestResult } from '@/types/propertyTypes/propertyTypes';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listPropertyTypes = async (client: SessionClient, query: PropertyTypeQuery): Promise<RequestResult<PagedResult<PropertyType>>> => {
  const response = await client.api.GET('/api/admin/property-types', {
    params: {
      query: {
        page: query.page,
        pageSize: query.pageSize,
        ...(query.search.trim() ? { search: query.search.trim() } : {}),
        ...(query.status ? { status: query.status } : {}),
      },
    },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createPropertyType = async (client: SessionClient, body: PropertyTypeBody): Promise<RequestResult<PropertyType>> => {
  const response = await client.api.POST('/api/admin/property-types', { body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updatePropertyType = async (client: SessionClient, code: string, body: PropertyTypeBody): Promise<RequestResult<PropertyType>> => {
  const response = await client.api.PATCH('/api/admin/property-types/{code}', { params: { path: { code } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
