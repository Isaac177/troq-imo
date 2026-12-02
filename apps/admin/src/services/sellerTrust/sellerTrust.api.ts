import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { PagedResult, RequestResult, TrustEvent, TrustListQuery, TrustOwner, TrustSummary } from '@/types/sellerTrust/sellerTrust';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listTrustOwners = async (client: SessionClient, query: TrustListQuery): Promise<RequestResult<PagedResult<TrustOwner>>> => {
  const response = await client.api.GET('/api/admin/trust/owners', {
    params: {
      query: {
        page: query.page,
        pageSize: query.pageSize,
        ...(query.search.trim() ? { search: query.search.trim() } : {}),
        ...(query.level ? { level: query.level } : {}),
        ...(query.flag ? { flag: query.flag } : {}),
      },
    },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getTrust = async (client: SessionClient, ownerId: string): Promise<RequestResult<TrustSummary>> => {
  const response = await client.api.GET('/api/admin/trust/owners/{ownerId}', { params: { path: { ownerId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listTrustEvents = async (client: SessionClient, ownerId: string, kind: string, page: number, pageSize: number): Promise<RequestResult<PagedResult<TrustEvent>>> => {
  const response = await client.api.GET('/api/admin/trust/owners/{ownerId}/events', {
    params: { path: { ownerId }, query: { page, pageSize, ...(kind ? { kind } : {}) } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const setVerification = async (client: SessionClient, ownerId: string, level: string, note: string): Promise<RequestResult<TrustSummary>> => {
  const response = await client.api.POST('/api/admin/trust/owners/{ownerId}/verification', { params: { path: { ownerId } }, body: { level, note } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const addStrike = async (client: SessionClient, ownerId: string, reasonCode: string, note: string): Promise<RequestResult<TrustSummary>> => {
  const response = await client.api.POST('/api/admin/trust/owners/{ownerId}/strikes', { params: { path: { ownerId } }, body: { reasonCode, note } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const revokeStrike = async (client: SessionClient, strikeId: string): Promise<RequestResult<TrustSummary>> => {
  const response = await client.api.POST('/api/admin/trust/strikes/{strikeId}/revoke', { params: { path: { strikeId } }, body: {} });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const setLimit = async (client: SessionClient, ownerId: string, days: number | null, note: string): Promise<RequestResult<TrustSummary>> => {
  const response = await client.api.POST('/api/admin/trust/owners/{ownerId}/limit', { params: { path: { ownerId } }, body: { days, note } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
