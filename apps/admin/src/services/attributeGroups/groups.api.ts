import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { AttributeGroup, CreateGroupBody, GroupQuery, PagedResult, RequestResult, UpdateGroupBody } from '@/types/attributeGroups/groups';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listGroups = async (client: SessionClient, query: GroupQuery): Promise<RequestResult<PagedResult<AttributeGroup>>> => {
  const response = await client.api.GET('/api/admin/attribute-groups', {
    params: { query: { lang: query.locale, page: query.page, pageSize: query.pageSize, ...(query.search.trim() ? { q: query.search.trim() } : {}) } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createGroup = async (client: SessionClient, body: CreateGroupBody): Promise<RequestResult<AttributeGroup>> => {
  const response = await client.api.POST('/api/admin/attribute-groups', { body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateGroup = async (client: SessionClient, id: string, body: UpdateGroupBody): Promise<RequestResult<AttributeGroup>> => {
  const response = await client.api.PATCH('/api/admin/attribute-groups/{groupId}', { params: { path: { groupId: id } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const retireGroup = async (client: SessionClient, id: string): Promise<RequestResult<AttributeGroup>> => {
  const response = await client.api.DELETE('/api/admin/attribute-groups/{groupId}', { params: { path: { groupId: id } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
