import type { SessionClient } from '@mungini/session';
import { apiErrorCode, extendedApi } from '@mungini/session';
import type { RequestResult, SettlementDetail, SettlementPage } from '@/types/settlements/settlements';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listSettlements = async (client: SessionClient, ownerId: string, page: number, pageSize: number): Promise<RequestResult<SettlementPage>> => {
  const response = await extendedApi(client).GET<SettlementPage>('/api/owner/commission-settlements', {
    params: { query: { ownerId, page, pageSize } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getSettlement = async (client: SessionClient, ownerId: string, settlementId: string): Promise<RequestResult<SettlementDetail>> => {
  const response = await extendedApi(client).GET<SettlementDetail>('/api/owner/commission-settlements/{settlementId}', {
    params: { path: { settlementId }, query: { ownerId } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
