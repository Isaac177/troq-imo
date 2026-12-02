import type { DocumentType, DocumentTypeBody, DocumentTypeDraft } from '@/types/documentTypes/documentTypes';

export const newDocumentType = (): DocumentTypeDraft => ({ code: null, nameEn: '', nameFr: '', sortOrder: '', active: true });

export const documentTypeFromRow = (row: DocumentType): DocumentTypeDraft => ({
  code: row.code,
  nameEn: row.nameEn,
  nameFr: row.nameFr,
  sortOrder: String(row.sortOrder),
  active: row.active,
});

export const validateDocumentType = (draft: DocumentTypeDraft): string | null => {
  if (!draft.nameEn.trim() || !draft.nameFr.trim()) return 'nameRequired';
  const order = draft.sortOrder.trim() === '' ? null : Number(draft.sortOrder);
  if (order !== null && !Number.isInteger(order)) return 'orderInvalid';
  return null;
};

export const documentTypeBody = (draft: DocumentTypeDraft): DocumentTypeBody => {
  const order = draft.sortOrder.trim() === '' ? null : Number(draft.sortOrder);
  return {
    nameEn: draft.nameEn.trim(),
    nameFr: draft.nameFr.trim(),
    active: draft.active,
    ...(order === null ? {} : { sortOrder: order }),
  };
};

export const rowBody = (row: DocumentType, active: boolean): DocumentTypeBody => documentTypeBody({ ...documentTypeFromRow(row), active });
