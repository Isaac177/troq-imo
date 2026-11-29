import type { SessionClient } from '@mungini/session';
import type { ReportOwnerPage, ReportRange, ReportSummary } from '@/types/reports/reports';

const rangeQuery = (range: ReportRange) => ({
  ...(range.start ? { from: range.start } : {}),
  ...(range.end ? { to: range.end } : {}),
});

export const loadReport = async (client: SessionClient, range: ReportRange): Promise<ReportSummary> => {
  const response = await client.api.GET('/api/admin/reports/summary', { params: { query: rangeQuery(range) } });
  if (response.error || !response.data) throw new Error('REPORT_LOAD_FAILED');
  return response.data.data;
};

export const loadReportOwners = async (client: SessionClient, range: ReportRange, page: number, pageSize: number): Promise<ReportOwnerPage> => {
  const response = await client.api.GET('/api/admin/dashboard/owners', { params: { query: { ...rangeQuery(range), page, pageSize } } });
  if (response.error || !response.data) throw new Error('REPORT_OWNERS_LOAD_FAILED');
  return response.data.data;
};
