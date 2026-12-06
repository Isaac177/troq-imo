import type { SessionClient } from '@mungini/session';
import { apiErrorCode, extendedApi } from '@mungini/session';
import type { AssistantResult } from '@/types/assistant/assistant';
import type { CreditLedgerRow, CreditOffers, CreditPurchase, CreditPurchaseInput } from '@/types/assistant/credits';

const fail = <T>(error: unknown): AssistantResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listCreditPacks = async (client: SessionClient, ownerId: string): Promise<AssistantResult<CreditOffers>> => {
  const response = await client.api.GET('/api/owner/agent/credit-packs', { params: { query: { ownerId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listCreditPurchases = async (client: SessionClient, ownerId: string, page: number, pageSize: number): Promise<AssistantResult<{ items: CreditPurchase[]; total: number }>> => {
  const response = await client.api.GET('/api/owner/agent/credit-purchases', { params: { query: { ownerId, page, pageSize } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: { items: response.data.data.items, total: response.data.data.total }, error: null };
};

export const createCreditPurchase = async (client: SessionClient, input: CreditPurchaseInput): Promise<AssistantResult<CreditPurchase>> => {
  const response = await client.api.POST('/api/owner/agent/credit-purchases', { body: { ...input, idempotencyKey: crypto.randomUUID() } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const checkCreditPurchase = async (client: SessionClient, purchaseId: string): Promise<AssistantResult<CreditPurchase>> => {
  const response = await extendedApi(client).GET<CreditPurchase>('/api/owner/agent/credit-purchases/{purchaseId}', { params: { path: { purchaseId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listCreditLedger = async (client: SessionClient, ownerId: string, page: number, pageSize: number): Promise<AssistantResult<{ items: CreditLedgerRow[]; total: number }>> => {
  const response = await client.api.GET('/api/owner/agent/credit-ledger', { params: { query: { ownerId, page, pageSize } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: { items: response.data.data.items, total: response.data.data.total }, error: null };
};
