import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type {
  AssistantAdjustment, AssistantAdjustmentBody, AssistantConsumptionOwner, AssistantConsumptionSummary, AssistantConsumptionTask, AssistantCreditsResult, AssistantLedgerRow, AssistantPage,
} from '@/types/assistantCredits/assistantCredits';

const fail = <T>(error: unknown): AssistantCreditsResult<T> => ({ data: null, error: apiErrorCode(error) });

export const getConsumptionSummary = async (client: SessionClient): Promise<AssistantCreditsResult<AssistantConsumptionSummary>> => {
  const response = await client.api.GET('/api/admin/agent-consumption/summary');
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listConsumptionOwners = async (client: SessionClient, q: string, sort: string, descending: boolean, page: number, pageSize: number): Promise<AssistantCreditsResult<AssistantPage<AssistantConsumptionOwner>>> => {
  const response = await client.api.GET('/api/admin/agent-consumption/owners', { params: { query: { page, pageSize, sort, descending, ...(q ? { q } : {}) } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: { items: response.data.data.items, total: response.data.data.total }, error: null };
};

export const listOwnerLedger = async (client: SessionClient, ownerId: string, page: number, pageSize: number): Promise<AssistantCreditsResult<AssistantPage<AssistantLedgerRow>>> => {
  const response = await client.api.GET('/api/admin/agent-consumption/owners/{ownerId}/ledger', { params: { path: { ownerId }, query: { page, pageSize } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: { items: response.data.data.items, total: response.data.data.total }, error: null };
};

export const listOwnerTasks = async (client: SessionClient, ownerId: string, page: number, pageSize: number): Promise<AssistantCreditsResult<AssistantPage<AssistantConsumptionTask>>> => {
  const response = await client.api.GET('/api/admin/agent-consumption/owners/{ownerId}/tasks', { params: { path: { ownerId }, query: { page, pageSize } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: { items: response.data.data.items, total: response.data.data.total }, error: null };
};

export const adjustAssistantCredits = async (client: SessionClient, body: AssistantAdjustmentBody): Promise<AssistantCreditsResult<AssistantAdjustment>> => {
  const response = await client.api.POST('/api/admin/agent-credit-adjustments', { body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
