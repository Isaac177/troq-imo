import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type {
  AdminCategory,
  AdminCategoryDetail,
  CategoryListQuery,
  CityToggle,
  CreateCategoryBody,
  PagedResult,
  RequestResult,
  UpdateCategoryBody,
} from '@/types/categories/categories';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listCategories = async (client: SessionClient, query: CategoryListQuery): Promise<RequestResult<PagedResult<AdminCategory>>> => {
  const response = await client.api.GET('/api/admin/categories', {
    params: {
      query: {
        lang: query.locale,
        page: query.page,
        pageSize: query.pageSize,
        ...(query.parentId ? { parentId: query.parentId } : query.flat ? {} : { roots: true }),
        ...(query.search.trim() ? { q: query.search.trim() } : {}),
        ...(query.status ? { status: query.status } : {}),
      },
    },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listAllSiblings = async (client: SessionClient, locale: string, parentId: string): Promise<RequestResult<AdminCategory[]>> => {
  const items: AdminCategory[] = [];
  for (let page = 1; ; page += 1) {
    const result = await listCategories(client, { locale, parentId, search: '', status: '', page, pageSize: 100 });
    if (!result.data) return { data: null, error: result.error };
    items.push(...result.data.items);
    if (items.length >= result.data.total || result.data.items.length === 0) return { data: items, error: null };
  }
};

export const getCategory = async (client: SessionClient, id: string, locale: string): Promise<RequestResult<AdminCategoryDetail>> => {
  const response = await client.api.GET('/api/admin/categories/{categoryId}', {
    params: { path: { categoryId: id }, query: { lang: locale } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createCategory = async (client: SessionClient, body: CreateCategoryBody): Promise<RequestResult<AdminCategoryDetail>> => {
  const response = await client.api.POST('/api/admin/categories', { body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateCategory = async (client: SessionClient, id: string, body: UpdateCategoryBody): Promise<RequestResult<AdminCategoryDetail>> => {
  const response = await client.api.PATCH('/api/admin/categories/{categoryId}', { params: { path: { categoryId: id } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const retireCategory = async (client: SessionClient, id: string): Promise<RequestResult<AdminCategoryDetail>> => {
  const response = await client.api.DELETE('/api/admin/categories/{categoryId}', { params: { path: { categoryId: id } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const reorderCategories = async (client: SessionClient, parentId: string | null, ids: string[]): Promise<RequestResult<AdminCategory[]>> => {
  const response = await client.api.PUT('/api/admin/categories/reorder', { body: { parentId, ids } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const setCategoryCities = async (client: SessionClient, id: string, cities: CityToggle[]): Promise<RequestResult<AdminCategoryDetail>> => {
  const response = await client.api.PUT('/api/admin/categories/{categoryId}/cities', { params: { path: { categoryId: id } }, body: { cities } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listCategoryCities = (client: SessionClient) => client.api.GET('/api/public/cities');

export const listLanguages = (client: SessionClient) => client.api.GET('/api/public/languages');
