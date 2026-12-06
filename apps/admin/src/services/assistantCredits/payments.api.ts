import type { SessionClient } from '@mungini/session';
import { apiErrorCode, extendedApi } from '@mungini/session';
import type { AssistantCreditsResult, AssistantPurchase } from '@/types/assistantCredits/assistantCredits';
import type { CreditMovement, PaymentFilters, PaymentsSummary } from '@/types/assistantCredits/payments';

type Listing<T> = { items: T[]; total: number };

const fail = <T>(error: unknown): AssistantCreditsResult<T> => ({ data: null, error: apiErrorCode(error) });

const dates = (filters: PaymentFilters) => ({ ...(filters.from ? { from: filters.from } : {}), ...(filters.to ? { to: filters.to } : {}) });

export const getPaymentsSummary = async (client: SessionClient, filters: PaymentFilters, currency: string): Promise<AssistantCreditsResult<PaymentsSummary>> => {
  const response = await extendedApi(client).GET<PaymentsSummary>('/api/admin/agent-credit-purchases/summary', { params: { query: { ...dates(filters), currency } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listPaymentPurchases = async (client: SessionClient, filters: PaymentFilters, status: string, page: number, pageSize: number): Promise<AssistantCreditsResult<Listing<AssistantPurchase>>> => {
  const query = { page, pageSize, ...dates(filters), ...(status ? { status } : {}), ...(filters.q ? { q: filters.q } : {}) };
  const response = await extendedApi(client).GET<Listing<AssistantPurchase>>('/api/admin/agent-credit-purchases', { params: { query } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listCreditMovements = async (client: SessionClient, filters: PaymentFilters, kind: string, page: number, pageSize: number): Promise<AssistantCreditsResult<Listing<CreditMovement>>> => {
  const query = { page, pageSize, ...dates(filters), ...(kind ? { kind } : {}), ...(filters.q ? { q: filters.q } : {}) };
  const response = await extendedApi(client).GET<Listing<CreditMovement>>('/api/admin/agent-credit-movements', { params: { query } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
