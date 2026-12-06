import { apiErrorCode, extendedApi } from '@mungini/session';
import type { SessionClient } from '@mungini/session';
import type { CreditTopup, CreditTopupPage, TopupInput, TopupResult } from '@/types/credits/topups';

const settle = <T>(response: { data?: { data: T }; error?: unknown }): TopupResult<T> => {
  if (response.error || !response.data) return { data: null, error: apiErrorCode(response.error) };
  return { data: response.data.data, error: null };
};

export const startTopup = async (client: SessionClient, input: TopupInput) =>
  settle(await extendedApi(client).POST<CreditTopup>('/api/owner/credits/topups', { body: input }));

export const listTopups = async (client: SessionClient, ownerId: string, page: number, pageSize: number) =>
  settle(await extendedApi(client).GET<CreditTopupPage>('/api/owner/credits/topups', { params: { query: { ownerId, page, pageSize } } }));

export const checkTopup = async (client: SessionClient, ownerId: string, id: string) =>
  settle(await extendedApi(client).GET<CreditTopup>('/api/owner/credits/topups/{topup_id}', { params: { path: { topup_id: id }, query: { ownerId } } }));
