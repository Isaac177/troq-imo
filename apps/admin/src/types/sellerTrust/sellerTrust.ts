import type { components } from '@mungini/api';

export type TrustOwner = components['schemas']['TrustOwnerView'];
export type TrustSummary = components['schemas']['TrustView'];
export type TrustEvent = components['schemas']['TrustEventView'];

export type RequestResult<T> = { data: T | null; error: string | null };
export type PagedResult<T> = { items: T[]; total: number; page: number; pageSize: number };

export const TRUST_LEVELS = ['NONE', 'PHONE', 'ID', 'BUSINESS'] as const;
export const TRUST_FLAGS = ['LIMITED', 'STRIKES'] as const;
export const TRUST_KINDS = ['STRIKE', 'VERIFICATION', 'LIMIT'] as const;
export const NOTE_MAX = 500;
export const LIMIT_DAYS_MAX = 365;

export type TrustListQuery = { search: string; level: string; flag: string; page: number; pageSize: number };
export type TrustAction = 'level' | 'strike' | 'limit';

export type TrustActionDraft = {
  level: string;
  reasonCode: string;
  reasonLabel: string;
  days: string;
  note: string;
};

export const TRUST_ERROR_CODES = [
  'FORBIDDEN',
  'PERMISSION_MISSING',
  'TRUST_OWNER_NOT_FOUND',
  'TRUST_LEVEL_INVALID',
  'TRUST_STRIKE_INVALID',
  'TRUST_STRIKE_NOT_FOUND',
  'TRUST_STRIKE_REVOKED',
  'TRUST_NOTE_TOO_LONG',
  'TRUST_LIMIT_DAYS_INVALID',
  'TRUST_FLAG_INVALID',
  'TRUST_KIND_INVALID',
] as const;
