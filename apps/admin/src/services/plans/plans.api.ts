import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type {
  Plan, PlanCreateBody, PlanPage, PlanPayment, PlanPaymentDecisionBody, PlanPaymentDecisionResult, PlanPaymentPage, PlanUpdateBody, RequestResult,
} from '@/types/plans/plans';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listPlans = async (client: SessionClient, status: string, page: number, pageSize: number): Promise<RequestResult<PlanPage>> => {
  const query = { page, pageSize, ...(status ? { status } : {}) };
  const response = await client.api.GET('/api/admin/plans', { params: { query } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createPlan = async (client: SessionClient, body: PlanCreateBody): Promise<RequestResult<Plan>> => {
  const response = await client.api.POST('/api/admin/plans', { body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updatePlan = async (client: SessionClient, planId: string, body: PlanUpdateBody): Promise<RequestResult<Plan>> => {
  const response = await client.api.PATCH('/api/admin/plans/{planId}', { params: { path: { planId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listPayments = async (client: SessionClient, status: string, q: string, page: number, pageSize: number): Promise<RequestResult<PlanPaymentPage>> => {
  const query = { page, pageSize, ...(status ? { status } : {}), ...(q ? { q } : {}) };
  const response = await client.api.GET('/api/admin/plan-payments', { params: { query } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const decidePayment = async (client: SessionClient, paymentId: string, body: PlanPaymentDecisionBody): Promise<RequestResult<PlanPaymentDecisionResult>> => {
  const response = await client.api.POST('/api/admin/plan-payments/{paymentId}/decide', { params: { path: { paymentId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export type { PlanPayment };
