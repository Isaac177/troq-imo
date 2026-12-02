import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type {
  CreateDefinitionBody,
  DefinitionDetail,
  DefinitionGroup,
  DefinitionQuery,
  OptionSetItem,
  PagedResult,
  RequestResult,
  UpdateDefinitionBody,
  AttributeDefinition,
} from '@/types/attributes/definitions';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listDefinitions = async (client: SessionClient, query: DefinitionQuery): Promise<RequestResult<PagedResult<AttributeDefinition>>> => {
  const response = await client.api.GET('/api/admin/attributes', {
    params: {
      query: {
        lang: query.locale,
        page: query.page,
        pageSize: query.pageSize,
        ...(query.search.trim() ? { q: query.search.trim() } : {}),
        ...(query.groupKey ? { groupKey: query.groupKey } : {}),
        ...(query.valueType ? { valueType: query.valueType } : {}),
        ...(query.status ? { status: query.status } : {}),
      },
    },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getDefinition = async (client: SessionClient, id: string, locale: string): Promise<RequestResult<DefinitionDetail>> => {
  const response = await client.api.GET('/api/admin/attributes/{attributeId}', { params: { path: { attributeId: id }, query: { lang: locale } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createDefinition = async (client: SessionClient, body: CreateDefinitionBody): Promise<RequestResult<DefinitionDetail>> => {
  const response = await client.api.POST('/api/admin/attributes', { body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateDefinition = async (client: SessionClient, id: string, body: UpdateDefinitionBody): Promise<RequestResult<DefinitionDetail>> => {
  const response = await client.api.PATCH('/api/admin/attributes/{attributeId}', { params: { path: { attributeId: id } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const retireDefinition = async (client: SessionClient, id: string): Promise<RequestResult<DefinitionDetail>> => {
  const response = await client.api.DELETE('/api/admin/attributes/{attributeId}', { params: { path: { attributeId: id } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listDefinitionGroups = async (client: SessionClient, locale: string): Promise<RequestResult<PagedResult<DefinitionGroup>>> => {
  const response = await client.api.GET('/api/admin/attribute-groups', { params: { query: { lang: locale, page: 1, pageSize: 100 } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const searchOptionSets = async (client: SessionClient, search: string): Promise<RequestResult<PagedResult<OptionSetItem>>> => {
  const response = await client.api.GET('/api/admin/option-sets', {
    params: { query: { status: 'ACTIVE', page: 1, pageSize: 30, ...(search.trim() ? { q: search.trim() } : {}) } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const searchChoiceAttributes = async (client: SessionClient, locale: string, search: string): Promise<RequestResult<PagedResult<AttributeDefinition>>> => {
  const response = await client.api.GET('/api/admin/attributes', {
    params: { query: { lang: locale, status: 'ACTIVE', valueType: 'CHOICE', page: 1, pageSize: 30, ...(search.trim() ? { q: search.trim() } : {}) } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
