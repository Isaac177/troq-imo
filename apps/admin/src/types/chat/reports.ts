import type { components } from '@mungini/api';

export type ChatReport = components['schemas']['ChatReportView'] & { reporterUserId?: string | null; reportedUserId?: string | null };
export type ChatReportDetail = Omit<components['schemas']['ChatReportDetail'], 'report'> & { report: ChatReport };
export type ChatReportPage = { items: ChatReport[]; total: number; page: number; pageSize: number };
