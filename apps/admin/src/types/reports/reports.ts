import type { components } from '@mungini/api';

export type ReportSummary = components['schemas']['AnalyticsSummary'];
export type ReportRange = { start: string | null; end: string | null };
export type ReportHostRow = components['schemas']['HostFigures'];
export type ReportHostPage = { items: ReportHostRow[]; total: number; page: number; pageSize: number };
