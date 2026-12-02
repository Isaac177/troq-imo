import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { PlanCategoryLimit, PlanLimitsBody, PlanLimitsSaved, RequestResult } from '@/types/planLimits/planLimits';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

const PAGE_SIZE = 100;

export const listAllPlanLimits = async (client: SessionClient, planId: string): Promise<RequestResult<PlanCategoryLimit[]>> => {
  const items: PlanCategoryLimit[] = [];
  for (let page = 1; ; page += 1) {
    const response = await client.api.GET('/api/admin/plans/{planId}/category-limits', { params: { path: { planId }, query: { page, pageSize: PAGE_SIZE } } });
    if (response.error || !response.data) return fail(response.error);
    items.push(...response.data.data.items);
    if (items.length >= response.data.data.total || response.data.data.items.length === 0) return { data: items, error: null };
  }
};

export const replacePlanLimits = async (client: SessionClient, planId: string, body: PlanLimitsBody): Promise<RequestResult<PlanLimitsSaved>> => {
  const response = await client.api.PUT('/api/admin/plans/{planId}/category-limits', { params: { path: { planId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
