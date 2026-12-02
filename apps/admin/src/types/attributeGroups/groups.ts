import type { components } from '@mungini/api';

export type AttributeGroup = components['schemas']['AdminGroupView'];
export type GroupTranslation = components['schemas']['GroupTranslation'];
export type CreateGroupBody = components['schemas']['CreateGroupInput'];
export type UpdateGroupBody = components['schemas']['UpdateGroupInput'];

export type RequestResult<T> = { data: T | null; error: string | null };
export type PagedResult<T> = { items: T[]; total: number; page: number; pageSize: number };

export const GROUP_STATUSES = ['ACTIVE', 'RETIRED'] as const;
export type GroupStatus = (typeof GROUP_STATUSES)[number];

export type GroupDraft = {
  id: string | null;
  key: string;
  keyTouched: boolean;
  position: string;
  status: GroupStatus;
  labels: Record<string, string>;
};

export type GroupQuery = { locale: string; search: string; page: number; pageSize: number };

export const GROUP_ERROR_CODES = [
  'FORBIDDEN',
  'PERMISSION_MISSING',
  'ATTRIBUTE_GROUP_NOT_FOUND',
  'ATTRIBUTE_GROUP_KEY_TAKEN',
  'ATTRIBUTE_KEY_INVALID',
  'ATTRIBUTE_TYPE_IMMUTABLE',
  'ATTRIBUTE_INVALID_FIELD',
] as const;
