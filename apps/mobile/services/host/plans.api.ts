import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { HostPayment, HostPlan, HostQuota } from '@/types/host/plans';
import type { HostResult } from '@/types/host/posts';

export const getQuota = async (client: SessionClient, ownerId: string): Promise<HostResult<HostQuota>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/plan', { params: { path: { ownerId } } });
  if (response.error || !response.data) return { data: null, error: apiErrorCode(response.error) };
  return { data: response.data.data, error: null };
};

export const listPlans = async (client: SessionClient, ownerId: string): Promise<HostResult<HostPlan[]>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/plans', { params: { path: { ownerId }, query: { status: 'ACTIVE', page: 1, pageSize: 50 } } });
  if (response.error || !response.data) return { data: null, error: apiErrorCode(response.error) };
  return { data: response.data.data.items, error: null };
};

export const listPayments = async (client: SessionClient, ownerId: string): Promise<HostResult<HostPayment[]>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/plan-payments', { params: { path: { ownerId }, query: { page: 1, pageSize: 20 } } });
  if (response.error || !response.data) return { data: null, error: apiErrorCode(response.error) };
  return { data: response.data.data.items, error: null };
};
