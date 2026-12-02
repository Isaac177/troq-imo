import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { CreateOptionBody, OptionItem, OptionQuery, PagedResult, RequestResult, UpdateOptionBody } from '@/types/options/options';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listOptions = async (client: SessionClient, query: OptionQuery): Promise<RequestResult<PagedResult<OptionItem>>> => {
  const response = await client.api.GET('/api/admin/option-sets/{key}/options', {
    params: {
      path: { key: query.setKey },
      query: {
        lang: query.locale,
        page: query.page,
        pageSize: query.pageSize,
        ...(query.search.trim() ? { q: query.search.trim() } : {}),
        ...(query.status ? { status: query.status } : {}),
      },
    },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createOption = async (client: SessionClient, setKey: string, body: CreateOptionBody): Promise<RequestResult<OptionItem>> => {
  const response = await client.api.POST('/api/admin/option-sets/{key}/options', { params: { path: { key: setKey } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateOption = async (client: SessionClient, id: string, body: UpdateOptionBody): Promise<RequestResult<OptionItem>> => {
  const response = await client.api.PATCH('/api/admin/options/{optionId}', { params: { path: { optionId: id } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const searchParentSets = async (client: SessionClient, search: string): Promise<RequestResult<PagedResult<{ key: string }>>> => {
  const response = await client.api.GET('/api/admin/option-sets', {
    params: { query: { status: 'ACTIVE', page: 1, pageSize: 30, ...(search.trim() ? { q: search.trim() } : {}) } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const searchParentOptions = async (client: SessionClient, setKey: string, locale: string, search: string): Promise<RequestResult<PagedResult<OptionItem>>> => {
  const response = await client.api.GET('/api/admin/option-sets/{key}/options', {
    params: { path: { key: setKey }, query: { lang: locale, status: 'ACTIVE', page: 1, pageSize: 30, ...(search.trim() ? { q: search.trim() } : {}) } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
