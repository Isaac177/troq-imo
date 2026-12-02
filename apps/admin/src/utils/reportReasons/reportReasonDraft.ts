import { ALL_CATEGORIES, type ReportReason, type ReportReasonBody, type ReportReasonDraft } from '@/types/reportReasons/reportReasons';

export const newReportReason = (): ReportReasonDraft => ({
  code: null,
  nameEn: '',
  nameFr: '',
  categoryId: ALL_CATEGORIES,
  categoryLabel: '',
  position: '',
  active: true,
});

export const reportReasonFromRow = (row: ReportReason): ReportReasonDraft => ({
  code: row.code,
  nameEn: row.nameEn,
  nameFr: row.nameFr,
  categoryId: row.categoryId ?? ALL_CATEGORIES,
  categoryLabel: row.categoryPath ?? '',
  position: String(row.position),
  active: row.active,
});

export const validateReportReason = (draft: ReportReasonDraft): string | null => {
  if (!draft.nameEn.trim() || !draft.nameFr.trim()) return 'nameRequired';
  const position = draft.position.trim() === '' ? null : Number(draft.position);
  if (position !== null && (!Number.isInteger(position) || position < 0)) return 'positionInvalid';
  return null;
};

export const reportReasonBody = (draft: ReportReasonDraft): ReportReasonBody => {
  const position = draft.position.trim() === '' ? null : Number(draft.position);
  return {
    nameEn: draft.nameEn.trim(),
    nameFr: draft.nameFr.trim(),
    active: draft.active,
    categoryId: draft.categoryId === ALL_CATEGORIES ? null : draft.categoryId,
    ...(position === null ? {} : { position }),
  };
};

export const rowBody = (row: ReportReason, active: boolean): ReportReasonBody => reportReasonBody({ ...reportReasonFromRow(row), active });
