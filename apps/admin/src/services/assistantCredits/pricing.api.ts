import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { AssistantCreditsResult, AssistantOwnerTerms, AssistantOwnerTermsBody, AssistantOwnerTermsResult, AssistantPack, AssistantPage, AssistantPricing, AssistantPricingBody } from '@/types/assistantCredits/assistantCredits';

const fail = <T>(error: unknown): AssistantCreditsResult<T> => ({ data: null, error: apiErrorCode(error) });

export const getAssistantPricing = async (client: SessionClient): Promise<AssistantCreditsResult<AssistantPricing>> => {
  const response = await client.api.GET('/api/admin/agent-pricing');
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const saveAssistantPricing = async (client: SessionClient, body: AssistantPricingBody): Promise<AssistantCreditsResult<AssistantPricing>> => {
  const response = await client.api.PUT('/api/admin/agent-pricing', { body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listAssistantTerms = async (client: SessionClient, q: string, page: number, pageSize: number): Promise<AssistantCreditsResult<AssistantPage<AssistantOwnerTerms>>> => {
  const response = await client.api.GET('/api/admin/agent-owner-terms', { params: { query: { page, pageSize, ...(q ? { q } : {}) } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: { items: response.data.data.items, total: response.data.data.total }, error: null };
};

export const saveAssistantTerms = async (client: SessionClient, ownerId: string, body: AssistantOwnerTermsBody): Promise<AssistantCreditsResult<AssistantOwnerTermsResult>> => {
  const response = await client.api.PUT('/api/admin/agent-owner-terms/{ownerId}', { params: { path: { ownerId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createAssistantPack = async (client: SessionClient, credits: number): Promise<AssistantCreditsResult<AssistantPack>> => {
  const response = await client.api.POST('/api/admin/agent-credit-packs', { body: { credits, active: true } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateAssistantPack = async (client: SessionClient, credits: number, body: { active?: boolean; credits?: number }): Promise<AssistantCreditsResult<AssistantPack>> => {
  const response = await client.api.PATCH('/api/admin/agent-credit-packs/{credits}', { params: { path: { credits } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const orderAssistantPacks = async (client: SessionClient, credits: number[]): Promise<AssistantCreditsResult<AssistantPack[]>> => {
  const response = await client.api.PUT('/api/admin/agent-credit-packs/order', { body: { credits } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
