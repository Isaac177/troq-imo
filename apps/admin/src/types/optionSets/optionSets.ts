import type { components } from '@mungini/api';

export type OptionSet = components['schemas']['AdminOptionSetItem'];

export type RequestResult<T> = { data: T | null; error: string | null };
export type PagedResult<T> = { items: T[]; total: number; page: number; pageSize: number };

export const OPTION_SET_STATUSES = ['ACTIVE', 'RETIRED'] as const;
export type OptionSetStatus = (typeof OPTION_SET_STATUSES)[number];

export type OptionSetQuery = { search: string; status: string; page: number; pageSize: number };

export const OPTION_SET_ERROR_CODES = [
  'FORBIDDEN',
  'PERMISSION_MISSING',
  'OPTION_SET_NOT_FOUND',
  'OPTION_SET_KEY_TAKEN',
  'OPTION_VERSION_CONFLICT',
  'OPTION_INVALID_FIELD',
] as const;
