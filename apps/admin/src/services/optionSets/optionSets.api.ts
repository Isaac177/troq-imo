import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { OptionSet, OptionSetQuery, OptionSetStatus, PagedResult, RequestResult } from '@/types/optionSets/optionSets';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listOptionSets = async (client: SessionClient, query: OptionSetQuery): Promise<RequestResult<PagedResult<OptionSet>>> => {
  const response = await client.api.GET('/api/admin/option-sets', {
    params: {
      query: {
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

export const createOptionSet = async (client: SessionClient, key: string): Promise<RequestResult<OptionSet>> => {
  const response = await client.api.POST('/api/admin/option-sets', { body: { key } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const setOptionSetStatus = async (client: SessionClient, row: OptionSet, status: OptionSetStatus): Promise<RequestResult<OptionSet>> => {
  const response = await client.api.PATCH('/api/admin/option-sets/{key}', { params: { path: { key: row.key } }, body: { expectedVersion: row.version, status } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
