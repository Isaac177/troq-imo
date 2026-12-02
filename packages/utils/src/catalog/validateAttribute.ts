import type { AttributeDefinition, AttributeValue, OptionItem, OutOfRangeKind, ValidationViolation, ViolationParams } from '@mungini/types';
import { parseIsoDay } from '../date/dayParts';
import { isRangeValue } from './emptyValue';

const violation = (code: ValidationViolation['code'], key: string, params?: ViolationParams): ValidationViolation => ({ code, key, ...(params ? { params } : {}) });

const outOfRange = (key: string, kind: OutOfRangeKind, params: ViolationParams = {}): ValidationViolation => violation('ATTRIBUTE_OUT_OF_RANGE', key, { ...params, kind });

const aligned = (value: number, step: number): boolean => {
  const quotient = value / step;
  return Math.abs(quotient - Math.round(quotient)) < 1e-9;
};

export const validateNumber = (definition: AttributeDefinition, value: number): ValidationViolation[] => {
  const { key, min, max, step, valueType } = definition;
  if (!Number.isFinite(value)) return [violation('ATTRIBUTE_TYPE_INVALID', key)];
  if ((valueType === 'INTEGER' || valueType === 'YEAR' || valueType === 'MONEY_CDF') && !Number.isInteger(value)) return [violation('ATTRIBUTE_TYPE_INVALID', key)];
  if (min !== null && value < min) return [outOfRange(key, 'min', { min, max })];
  if (max !== null && value > max) return [outOfRange(key, 'max', { min, max })];
  if (step !== null && step > 0 && !aligned(value - (min ?? 0), step)) return [outOfRange(key, 'step', { step })];
  return [];
};

const validateText = (definition: AttributeDefinition, value: string): ValidationViolation[] => {
  const { key, maxLength, pattern, valueType } = definition;
  if (maxLength !== null && value.length > maxLength) return [outOfRange(key, 'length', { maxLength })];
  if (valueType === 'DATE' && parseIsoDay(value) === null) return [violation('ATTRIBUTE_TYPE_INVALID', key)];
  if (pattern !== null && pattern !== '') {
    try {
      if (!new RegExp(pattern).test(value)) return [violation('ATTRIBUTE_PATTERN_INVALID', key, { pattern })];
    } catch {
      return [];
    }
  }
  return [];
};

const validateRange = (definition: AttributeDefinition, value: AttributeValue): ValidationViolation[] => {
  const { key } = definition;
  if (!isRangeValue(value)) return [violation('ATTRIBUTE_TYPE_INVALID', key)];
  const bounds = [value.min, value.max].filter((bound): bound is number => bound !== null && bound !== undefined);
  const problems = bounds.flatMap((bound) => validateNumber(definition, bound));
  if (problems.length > 0) return problems.slice(0, 1);
  if (value.min !== null && value.max !== null && value.min > value.max) return [outOfRange(key, 'range', { min: value.min, max: value.max })];
  return [];
};

const validateChoice = (definition: AttributeDefinition, codes: string[], options: OptionItem[] | null, parentValue: AttributeValue | undefined): ValidationViolation[] => {
  const { key, dependsOnKey } = definition;
  if (options === null) return [];
  const known = new Map(options.map((option) => [option.code, option]));
  if (codes.some((code) => !known.has(code))) return [violation('ATTRIBUTE_OPTION_INVALID', key)];
  if (dependsOnKey === null) return [];
  if (typeof parentValue !== 'string' || parentValue === '') return [violation('ATTRIBUTE_DEPENDENCY_INVALID', key, { dependsOnKey })];
  if (codes.some((code) => known.get(code)?.parentCode !== parentValue)) return [violation('ATTRIBUTE_DEPENDENCY_INVALID', key, { dependsOnKey })];
  return [];
};

export const validateAttributeValue = (
  definition: AttributeDefinition,
  value: AttributeValue,
  allOptions: OptionItem[] | null,
  parentValue: AttributeValue | undefined,
): ValidationViolation[] => {
  const { key, valueType } = definition;
  switch (valueType) {
    case 'TEXT':
    case 'LONG_TEXT':
    case 'URL':
    case 'PHONE':
    case 'DATE':
      return typeof value === 'string' ? validateText(definition, value) : [violation('ATTRIBUTE_TYPE_INVALID', key)];
    case 'INTEGER':
    case 'DECIMAL':
    case 'YEAR':
    case 'MONEY_CDF':
      return typeof value === 'number' ? validateNumber(definition, value) : [violation('ATTRIBUTE_TYPE_INVALID', key)];
    case 'BOOLEAN':
      return typeof value === 'boolean' ? [] : [violation('ATTRIBUTE_TYPE_INVALID', key)];
    case 'CHOICE':
      return typeof value === 'string' ? validateChoice(definition, [value], allOptions, parentValue) : [violation('ATTRIBUTE_TYPE_INVALID', key)];
    case 'MULTI_CHOICE':
      return Array.isArray(value) && value.every((code) => typeof code === 'string') ? validateChoice(definition, value, allOptions, parentValue) : [violation('ATTRIBUTE_TYPE_INVALID', key)];
    case 'RANGE_INTEGER':
    case 'RANGE_MONEY_CDF':
      return validateRange(definition, value);
  }
};
