import type { components } from '@mungini/api';

export type OptionItem = components['schemas']['AdminOptionItem'];
export type OptionLabel = components['schemas']['OptionLabel'];
export type CreateOptionBody = components['schemas']['CreateOptionInput'];
export type UpdateOptionBody = components['schemas']['UpdateOptionInput'];

export type RequestResult<T> = { data: T | null; error: string | null };
export type PagedResult<T> = { items: T[]; total: number; page: number; pageSize: number };

export const OPTION_STATUSES = ['ACTIVE', 'RETIRED'] as const;
export type OptionStatus = (typeof OPTION_STATUSES)[number];

export const NO_PARENT = 'none';

export type OptionDraft = {
  id: string | null;
  code: string;
  codeTouched: boolean;
  position: string;
  status: OptionStatus;
  labels: Record<string, string>;
  parentSet: string;
  parentCode: string;
  hadParent: boolean;
};

export type OptionQuery = { setKey: string; locale: string; search: string; status: string; page: number; pageSize: number };

export const OPTION_ERROR_CODES = [
  'FORBIDDEN',
  'PERMISSION_MISSING',
  'OPTION_SET_NOT_FOUND',
  'OPTION_NOT_FOUND',
  'OPTION_CODE_TAKEN',
  'OPTION_INVALID_FIELD',
] as const;
