import type { AttributeValue } from '@mungini/types';

export const isRangeValue = (value: unknown): value is { min: number | null; max: number | null } =>
  typeof value === 'object' && value !== null && !Array.isArray(value) && ('min' in value || 'max' in value);

export const isEmptyValue = (value: AttributeValue | undefined): boolean => {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  if (isRangeValue(value)) return (value.min ?? null) === null && (value.max ?? null) === null;
  return false;
};
