import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { PagedResult, ReportReason, ReportReasonBody, ReportReasonQuery, RequestResult } from '@/types/reportReasons/reportReasons';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listReportReasons = async (client: SessionClient, query: ReportReasonQuery): Promise<RequestResult<PagedResult<ReportReason>>> => {
  const response = await client.api.GET('/api/admin/report-reasons', {
    params: {
      query: {
        page: query.page,
        pageSize: query.pageSize,
        ...(query.search.trim() ? { search: query.search.trim() } : {}),
        ...(query.status ? { status: query.status } : {}),
      },
    },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createReportReason = async (client: SessionClient, body: ReportReasonBody): Promise<RequestResult<ReportReason>> => {
  const response = await client.api.POST('/api/admin/report-reasons', { body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateReportReason = async (client: SessionClient, code: string, body: ReportReasonBody): Promise<RequestResult<ReportReason>> => {
  const response = await client.api.PATCH('/api/admin/report-reasons/{code}', { params: { path: { code } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
