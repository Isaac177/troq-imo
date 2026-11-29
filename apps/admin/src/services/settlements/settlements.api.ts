import type { SessionClient } from '@mungini/session';
import { apiErrorCode, extendedApi } from '@mungini/session';
import type {
  AdminOwner,
  FailReasonCode,
  PayoutAccount,
  RequestResult,
  Settlement,
  SettlementDetail,
  SettlementPage,
} from '@/types/settlements/settlements';

type PagedResult<T> = { items: T[]; total: number; page: number; pageSize: number };

type CreateSettlementInput = { ownerId: string; periodFrom: string; periodTo: string };

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listAdminOwners = async (client: SessionClient): Promise<RequestResult<PagedResult<AdminOwner>>> => {
  const response = await client.api.GET('/api/admin/owners', { params: { query: { page: 1, pageSize: 100 } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listCities = (client: SessionClient) => client.api.GET('/api/public/cities');

export const listSettlements = async (client: SessionClient, ownerId: string, state: string, page: number, pageSize: number): Promise<RequestResult<SettlementPage>> => {
  const response = await extendedApi(client).GET<SettlementPage>('/api/admin/commission-settlements', {
    params: { query: { ownerId, page, pageSize, ...(state && state !== 'all' ? { state } : {}) } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getSettlement = async (client: SessionClient, ownerId: string, batchId: string): Promise<RequestResult<SettlementDetail>> => {
  const response = await extendedApi(client).GET<SettlementDetail>('/api/admin/commission-settlements/{batchId}', {
    params: { path: { batchId }, query: { ownerId } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createSettlement = async (client: SessionClient, input: CreateSettlementInput): Promise<RequestResult<SettlementDetail>> => {
  const response = await extendedApi(client).POST<SettlementDetail>('/api/admin/commission-settlements', {
    body: { ownerId: input.ownerId, periodFrom: input.periodFrom, periodTo: input.periodTo },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const approveSettlement = async (client: SessionClient, ownerId: string, batchId: string, expectedVersion: number): Promise<RequestResult<Settlement>> => {
  const response = await extendedApi(client).POST<Settlement>(`/api/admin/commission-settlements/${batchId}/approve`, {
    params: { query: { ownerId } },
    body: { expectedVersion },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const paySettlement = async (client: SessionClient, ownerId: string, batchId: string, expectedVersion: number, paymentRef: string): Promise<RequestResult<Settlement>> => {
  const response = await extendedApi(client).POST<Settlement>(`/api/admin/commission-settlements/${batchId}/pay`, {
    params: { query: { ownerId } },
    body: { expectedVersion, paymentRef },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const failSettlement = async (client: SessionClient, ownerId: string, batchId: string, expectedVersion: number, reasonCode: FailReasonCode): Promise<RequestResult<Settlement>> => {
  const response = await extendedApi(client).POST<Settlement>(`/api/admin/commission-settlements/${batchId}/fail`, {
    params: { query: { ownerId } },
    body: { expectedVersion, reasonCode },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getPayoutAccount = async (client: SessionClient, ownerId: string): Promise<RequestResult<PayoutAccount | null>> => {
  const response = await extendedApi(client).GET<PayoutAccount | null>('/api/admin/owners/{ownerId}/payout-account', {
    params: { path: { ownerId } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
