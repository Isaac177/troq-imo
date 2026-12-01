import type { components } from '@mungini/api';

export type ChatReport = components['schemas']['ChatReportView'];
export type ChatReportDetail = components['schemas']['ChatReportDetail'];
export type ChatReportPage = { items: ChatReport[]; total: number; page: number; pageSize: number };
