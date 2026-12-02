import type { components } from '@mungini/api';

export type AttributeDefinition = components['schemas']['AdminDefinitionItem'];
export type DefinitionDetail = components['schemas']['AdminDefinitionDetail'];
export type DefinitionTranslation = components['schemas']['AttributeTranslation'];
export type CreateDefinitionBody = components['schemas']['CreateDefinitionInput'];
export type UpdateDefinitionBody = components['schemas']['UpdateDefinitionInput'];
export type OptionSetItem = components['schemas']['AdminOptionSetItem'];
export type DefinitionGroup = components['schemas']['AdminGroupView'];

export type RequestResult<T> = { data: T | null; error: string | null };
export type PagedResult<T> = { items: T[]; total: number; page: number; pageSize: number };

export const VALUE_TYPES = [
  'TEXT', 'LONG_TEXT', 'INTEGER', 'DECIMAL', 'BOOLEAN', 'CHOICE', 'MULTI_CHOICE', 'DATE', 'YEAR', 'PHONE', 'URL', 'MONEY_CDF', 'RANGE_INTEGER', 'RANGE_MONEY_CDF',
] as const;
export const NUMERIC_TYPES: readonly string[] = ['INTEGER', 'DECIMAL', 'YEAR', 'MONEY_CDF', 'RANGE_INTEGER', 'RANGE_MONEY_CDF'];
export const CHOICE_TYPES: readonly string[] = ['CHOICE', 'MULTI_CHOICE'];
export const TEXT_TYPES: readonly string[] = ['TEXT', 'LONG_TEXT'];
export const FILTER_MODES = ['NONE', 'EQUALS', 'MULTI', 'RANGE', 'BOOLEAN'] as const;
export const UNITS = ['m2', 'm', 'km', 'cc', 'kg', 'g', 'l', 'ml', 'hp', 'gb', 'inch', 'hour', 'year', 'month', 'day', 'w', 'wh', 'va', 'kva', 'pct'] as const;
export const DEFINITION_STATUSES = ['ACTIVE', 'RETIRED'] as const;
export type DefinitionStatus = (typeof DEFINITION_STATUSES)[number];

export type LabelDraft = { label: string; help: string };

export type DefinitionDraft = {
  id: string | null;
  version: number;
  key: string;
  keyTouched: boolean;
  valueType: string;
  groupKey: string;
  unit: string;
  optionSetKey: string;
  dependsOnKey: string;
  min: string;
  max: string;
  step: string;
  maxLength: string;
  pattern: string;
  filterable: string;
  searchableWeight: string;
  sortable: boolean;
  sensitive: boolean;
  fact: boolean;
  aiHint: string;
  position: string;
  status: DefinitionStatus;
  translations: Record<string, LabelDraft>;
};

export type DefinitionFilters = { search: string; groupKey: string; valueType: string; status: string; page: number };

export type DefinitionQuery = { locale: string; search: string; groupKey: string; valueType: string; status: string; page: number; pageSize: number };

export const DEFINITION_ERROR_CODES = [
  'FORBIDDEN',
  'PERMISSION_MISSING',
  'ATTRIBUTE_NOT_FOUND',
  'ATTRIBUTE_KEY_TAKEN',
  'ATTRIBUTE_KEY_INVALID',
  'ATTRIBUTE_TYPE_IMMUTABLE',
  'ATTRIBUTE_TYPE_INVALID',
  'ATTRIBUTE_PATTERN_INVALID',
  'ATTRIBUTE_DEPENDENCY_INVALID',
  'ATTRIBUTE_INVALID_FIELD',
  'ATTRIBUTE_VERSION_CONFLICT',
  'ATTRIBUTE_GROUP_NOT_FOUND',
  'OPTION_SET_NOT_FOUND',
] as const;
