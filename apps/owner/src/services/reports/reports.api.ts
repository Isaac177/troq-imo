import type { SessionClient } from '@mungini/session';
import type { ReportRange, ReportSummary } from '@/types/reports/reports';

export const loadReport = async (client: SessionClient, ownerId: string, range: ReportRange, propertyId?: string): Promise<ReportSummary> => {
  const response = await client.api.GET('/api/owner/analytics/summary', {
    params: {
      query: {
        ownerId,
        ...(propertyId ? { propertyId } : {}),
        ...(range.start ? { from: range.start } : {}),
        ...(range.end ? { to: range.end } : {}),
      },
    },
  });
  if (response.error || !response.data) throw new Error('REPORT_LOAD_FAILED');
  return response.data.data;
};
