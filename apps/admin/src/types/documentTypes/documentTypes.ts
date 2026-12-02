import type { components } from '@mungini/api';

export type DocumentType = components['schemas']['AdminDocumentTypeView'];
export type DocumentTypeBody = components['schemas']['DocumentTypeInput'];

export type RequestResult<T> = { data: T | null; error: string | null };
export type PagedResult<T> = { items: T[]; total: number; page: number; pageSize: number };

export const DOCUMENT_TYPE_STATUSES = ['ACTIVE', 'RETIRED'] as const;

export type DocumentTypeDraft = {
  code: string | null;
  nameEn: string;
  nameFr: string;
  sortOrder: string;
  active: boolean;
};

export type DocumentTypeQuery = { search: string; status: string; page: number; pageSize: number };

export const DOCUMENT_TYPE_ERROR_CODES = [
  'FORBIDDEN',
  'PERMISSION_MISSING',
  'DOCUMENT_TYPE_NOT_FOUND',
  'DOCUMENT_TYPE_NAME_INVALID',
  'DOCUMENT_TYPE_CODE_EXHAUSTED',
  'DOCUMENT_TYPE_IN_USE',
  'PROPERTY_TYPE_CODE_INVALID',
] as const;
