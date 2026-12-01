import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { ChatReportDetail, ChatReportPage } from '@/types/chat/reports';

const failure = (error: unknown): Error => new Error(apiErrorCode(error));

export const listChatReports = async (client: SessionClient, status: string, page: number, pageSize: number): Promise<ChatReportPage> => {
  const { data, error } = await client.api.GET('/api/admin/chat/reports', { params: { query: { status: status || undefined, page, pageSize } } });
  if (error || !data) throw failure(error);
  return data.data;
};

export const getChatReport = async (client: SessionClient, id: string): Promise<ChatReportDetail> => {
  const { data, error } = await client.api.GET('/api/admin/chat/reports/{reportId}', { params: { path: { reportId: id } } });
  if (error || !data) throw failure(error);
  return data.data;
};

export const resolveChatReport = async (client: SessionClient, id: string, status: 'DISMISSED' | 'ACTIONED'): Promise<void> => {
  const { error } = await client.api.POST('/api/admin/chat/reports/{reportId}/resolve', { params: { path: { reportId: id } }, body: { status } });
  if (error) throw failure(error);
};
