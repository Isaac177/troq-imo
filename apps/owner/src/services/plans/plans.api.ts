import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { PaymentPage, PaymentRequestBody, PlanPage, PlanPayment, QuotaSummary, RequestResult } from '@/types/plans/plans';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const getQuota = async (client: SessionClient, ownerId: string): Promise<RequestResult<QuotaSummary>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/plan', { params: { path: { ownerId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listPlans = async (client: SessionClient, ownerId: string, page: number, pageSize: number): Promise<RequestResult<PlanPage>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/plans', { params: { path: { ownerId }, query: { page, pageSize } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listPayments = async (client: SessionClient, ownerId: string, page: number, pageSize: number): Promise<RequestResult<PaymentPage>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/plan-payments', { params: { path: { ownerId }, query: { page, pageSize } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const requestPayment = async (client: SessionClient, ownerId: string, body: PaymentRequestBody): Promise<RequestResult<PlanPayment>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/plan-payments', { params: { path: { ownerId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const cancelPayment = async (client: SessionClient, ownerId: string, paymentId: string, expectedVersion: number): Promise<RequestResult<PlanPayment>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/plan-payments/{paymentId}/cancel', {
    params: { path: { ownerId, paymentId } },
    body: { expectedVersion },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
