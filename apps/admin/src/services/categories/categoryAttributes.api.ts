import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { PagedResult, RequestResult } from '@/types/categories/categories';
import type { AttributeDefinition, AttributeGroup, CategoryMount, CreateMountBody, UpdateMountBody } from '@/types/categories/mounts';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listMounts = async (client: SessionClient, categoryId: string, locale: string, page: number, pageSize: number): Promise<RequestResult<PagedResult<CategoryMount>>> => {
  const response = await client.api.GET('/api/admin/categories/{categoryId}/attributes', {
    params: { path: { categoryId }, query: { lang: locale, page, pageSize } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createMount = async (client: SessionClient, categoryId: string, body: CreateMountBody): Promise<RequestResult<CategoryMount>> => {
  const response = await client.api.POST('/api/admin/categories/{categoryId}/attributes', { params: { path: { categoryId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateMount = async (client: SessionClient, mountId: string, body: UpdateMountBody): Promise<RequestResult<CategoryMount>> => {
  const response = await client.api.PATCH('/api/admin/category-attributes/{mountId}', { params: { path: { mountId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const deleteMount = async (client: SessionClient, mountId: string): Promise<RequestResult<CategoryMount>> => {
  const response = await client.api.DELETE('/api/admin/category-attributes/{mountId}', { params: { path: { mountId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const searchAttributes = async (client: SessionClient, locale: string, search: string): Promise<RequestResult<PagedResult<AttributeDefinition>>> => {
  const response = await client.api.GET('/api/admin/attributes', {
    params: { query: { lang: locale, status: 'ACTIVE', page: 1, pageSize: 30, ...(search.trim() ? { q: search.trim() } : {}) } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listAttributeGroups = async (client: SessionClient, locale: string): Promise<RequestResult<PagedResult<AttributeGroup>>> => {
  const response = await client.api.GET('/api/admin/attribute-groups', { params: { query: { lang: locale, page: 1, pageSize: 100 } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
