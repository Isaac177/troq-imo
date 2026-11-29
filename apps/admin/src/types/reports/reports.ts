import type { components } from '@mungini/api';

export type ReportSummary = components['schemas']['AnalyticsSummary'];
export type ReportRange = { start: string | null; end: string | null };
export type ReportOwnerRow = components['schemas']['OwnerFigures'];
export type ReportOwnerPage = { items: ReportOwnerRow[]; total: number; page: number; pageSize: number };
