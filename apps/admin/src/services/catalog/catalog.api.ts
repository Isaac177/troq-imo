import type { components } from '@mungini/api';
import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type {
  CatalogCategory,
  CatalogCategoryInput,
  CatalogCity,
  CatalogOwner,
  CatalogMedia,
  CatalogMediaInput,
  CatalogMediaUpdate,
  CatalogPage,
  CatalogSavedItem,
  CatalogTemplate,
  CatalogTemplateInput,
  CategoryListQuery,
  RequestResult,
  TemplateListQuery,
} from '@/types/catalog/catalog';

const accessibilityOf = (value: unknown): string[] => (
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
);

const templateOf = (item: components['schemas']['TemplateView']): CatalogTemplate => ({
  ...item,
  accessibility: accessibilityOf(item.accessibility),
});

const fail = <Data>(error: unknown): RequestResult<Data> => ({ data: null, error: apiErrorCode(error) });

export const listCategories = async (client: SessionClient, query: CategoryListQuery): Promise<RequestResult<CatalogPage<CatalogCategory>>> => {
  const response = await client.api.GET('/api/admin/accommodation-categories', {
    params: {
      query: {
        page: query.page,
        pageSize: query.pageSize,
        ...(query.status ? { status: query.status } : {}),
        ...(query.search.trim() ? { search: query.search.trim() } : {}),
      },
    },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createCategory = async (client: SessionClient, input: CatalogCategoryInput): Promise<RequestResult<CatalogSavedItem>> => {
  const response = await client.api.POST('/api/admin/accommodation-categories', { body: input });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateCategory = async (client: SessionClient, code: string, input: CatalogCategoryInput): Promise<RequestResult<CatalogSavedItem>> => {
  const response = await client.api.PATCH('/api/admin/accommodation-categories/{code}', {
    params: { path: { code } },
    body: input,
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listTemplates = async (client: SessionClient, query: TemplateListQuery): Promise<RequestResult<CatalogPage<CatalogTemplate>>> => {
  const response = await client.api.GET('/api/admin/accommodation-templates', {
    params: {
      query: {
        page: query.page,
        pageSize: query.pageSize,
        ...(query.ownerId && query.ownerId !== 'ALL' ? { ownerId: query.ownerId } : {}),
        ...(query.status ? { status: query.status } : {}),
        ...(query.categoryCode ? { categoryCode: query.categoryCode } : {}),
        ...(query.search.trim() ? { search: query.search.trim() } : {}),
      },
    },
  });
  if (response.error || !response.data) return fail(response.error);
  return {
    data: {
      items: response.data.data.items.map(templateOf),
      total: response.data.data.total,
      page: response.data.data.page,
      pageSize: response.data.data.pageSize,
    },
    error: null,
  };
};

export const createTemplate = async (client: SessionClient, input: CatalogTemplateInput): Promise<RequestResult<CatalogTemplate>> => {
  const response = await client.api.POST('/api/admin/accommodation-templates', { body: input });
  if (response.error || !response.data) return fail(response.error);
  return { data: templateOf(response.data.data), error: null };
};

export const updateTemplate = async (client: SessionClient, templateId: string, input: CatalogTemplateInput): Promise<RequestResult<CatalogTemplate>> => {
  const response = await client.api.PATCH('/api/admin/accommodation-templates/{templateId}', {
    params: { path: { templateId } },
    body: input,
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: templateOf(response.data.data), error: null };
};

const mediaContentUrl = async (client: SessionClient, templateId: string, mediaId: string): Promise<string | null> => {
  try {
    const response = await client.api.GET('/api/admin/accommodation-templates/{templateId}/media/{mediaId}/content', {
      params: { path: { templateId, mediaId } },
    });
    return response.data?.data.url ?? null;
  } catch {
    return null;
  }
};

export const listTemplateMedia = async (client: SessionClient, templateId: string): Promise<RequestResult<CatalogMedia[]>> => {
  const response = await client.api.GET('/api/admin/accommodation-templates/{templateId}/media', {
    params: { path: { templateId } },
  });
  if (response.error || !response.data) return fail(response.error);
  const media = await Promise.all(response.data.data.map(async (item) => {
    if (item.status !== 'READY') return { ...item, url: null };
    return { ...item, url: await mediaContentUrl(client, templateId, item.id) };
  }));
  return { data: media, error: null };
};

export const addTemplateMedia = async (client: SessionClient, templateId: string, input: CatalogMediaInput): Promise<RequestResult<CatalogMedia>> => {
  const response = await client.api.POST('/api/admin/accommodation-templates/{templateId}/media', {
    params: { path: { templateId } },
    body: { ...input, clientKey: crypto.randomUUID() },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: { ...response.data.data, url: null }, error: null };
};

export const updateTemplateMedia = async (client: SessionClient, templateId: string, mediaId: string, input: CatalogMediaUpdate): Promise<RequestResult<CatalogMedia>> => {
  const response = await client.api.PATCH('/api/admin/accommodation-templates/{templateId}/media/{mediaId}', {
    params: { path: { templateId, mediaId } },
    body: input,
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: { ...response.data.data, url: null }, error: null };
};

export const removeTemplateMedia = async (client: SessionClient, templateId: string, mediaId: string, expectedVersion: number): Promise<RequestResult<{ mediaId: string; status: string }>> => {
  const response = await client.api.DELETE('/api/admin/accommodation-templates/{templateId}/media/{mediaId}', {
    params: { path: { templateId, mediaId } },
    body: { expectedVersion },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listCatalogOwners = async (client: SessionClient): Promise<RequestResult<CatalogOwner[]>> => {
  const response = await client.api.GET('/api/admin/owners', { params: { query: { page: 1, pageSize: 100 } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data.items, error: null };
};

export const listCatalogCities = async (client: SessionClient): Promise<RequestResult<CatalogCity[]>> => {
  try {
    const response = await client.api.GET('/api/public/cities');
    if (!response.data) return { data: null, error: 'INTERNAL_ERROR' };
    return { data: response.data.data, error: null };
  } catch {
    return { data: null, error: 'INTERNAL_ERROR' };
  }
};
