import type { components } from '@mungini/api';

export type PlanCategoryLimit = components['schemas']['PlanCategoryLimitView'];
export type PlanLimitsBody = components['schemas']['SetCategoryLimitsInput'];
export type PlanLimitsSaved = components['schemas']['CategoryLimitsSaved'];

export type RequestResult<T> = { data: T | null; error: string | null };

export const MAX_WEIGHT = 100;
export const MAX_ACTIVE_LIMIT = 10000;
export const MAX_ITEMS = 500;

export type LimitRowDraft = {
  categoryId: string;
  path: string;
  nameEn: string | null;
  nameFr: string | null;
  weight: string;
  limit: string;
};

export const PLAN_LIMIT_ERROR_CODES = [
  'FORBIDDEN',
  'PERMISSION_MISSING',
  'PLAN_NOT_FOUND',
  'PLAN_VERSION_CONFLICT',
  'PLAN_CATEGORY_LIMIT_INVALID',
  'CATEGORY_NOT_FOUND',
] as const;
