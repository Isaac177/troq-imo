import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { AssistantCreditsResult, AssistantPack, AssistantPurchase } from '@/types/assistantCredits/assistantCredits';

const fail = <T>(error: unknown): AssistantCreditsResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listAssistantPurchases = async (client: SessionClient, status: string, q: string, page: number, pageSize: number): Promise<AssistantCreditsResult<{ items: AssistantPurchase[]; total: number }>> => {
  const query = { page, pageSize, ...(status ? { status } : {}), ...(q ? { q } : {}) };
  const response = await client.api.GET('/api/admin/agent-credit-purchases', { params: { query } });
  if (response.error || !response.data) return fail(response.error);
  return { data: { items: response.data.data.items, total: response.data.data.total }, error: null };
};

export const listAssistantPacks = async (client: SessionClient): Promise<AssistantCreditsResult<AssistantPack[]>> => {
  const response = await client.api.GET('/api/admin/agent-credit-packs');
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
