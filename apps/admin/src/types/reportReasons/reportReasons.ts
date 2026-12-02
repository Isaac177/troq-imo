import type { components } from '@mungini/api';

export type ReportReason = components['schemas']['AdminReasonView'];
export type ReportReasonBody = components['schemas']['ReasonInput'];

export type RequestResult<T> = { data: T | null; error: string | null };
export type PagedResult<T> = { items: T[]; total: number; page: number; pageSize: number };

export const REPORT_REASON_STATUSES = ['ACTIVE', 'RETIRED'] as const;
export const ALL_CATEGORIES = 'all';

export type ReportReasonDraft = {
  code: string | null;
  nameEn: string;
  nameFr: string;
  categoryId: string;
  categoryLabel: string;
  position: string;
  active: boolean;
};

export type ReportReasonQuery = { search: string; status: string; page: number; pageSize: number };

export const REPORT_REASON_ERROR_CODES = [
  'FORBIDDEN',
  'PERMISSION_MISSING',
  'REPORT_REASON_NOT_FOUND',
  'REPORT_REASON_NAME_INVALID',
  'REPORT_REASON_CODE_INVALID',
  'REPORT_REASON_CODE_EXHAUSTED',
  'REPORT_REASON_CATEGORY_UNKNOWN',
] as const;
