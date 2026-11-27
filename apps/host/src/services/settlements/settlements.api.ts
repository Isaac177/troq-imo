import type { SessionClient } from '@mungini/session';
import { apiErrorCode, extendedApi } from '@mungini/session';
import type { RequestResult, SettlementDetail, SettlementPage } from '@/types/settlements/settlements';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listSettlements = async (client: SessionClient, hostId: string, page: number, pageSize: number): Promise<RequestResult<SettlementPage>> => {
  const response = await extendedApi(client).GET<SettlementPage>('/api/host/commission-settlements', {
    params: { query: { hostId, page, pageSize } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getSettlement = async (client: SessionClient, hostId: string, settlementId: string): Promise<RequestResult<SettlementDetail>> => {
  const response = await extendedApi(client).GET<SettlementDetail>('/api/host/commission-settlements/{settlementId}', {
    params: { path: { settlementId }, query: { hostId } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
