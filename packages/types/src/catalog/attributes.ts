import type { AttributeUnit, FilterableKind, RequiredLevel, ValueType } from './vocabularies';

export type OptionItem = {
  code: string;
  parentCode: string | null;
  label: string;
  position: number;
  meta: Record<string, unknown> | null;
};

export type OptionSets = Record<string, OptionItem[]>;

export type OptionPage = {
  items: OptionItem[];
  total: number;
  page: number;
  pageSize: number;
};

export type RangeValue = {
  min: number | null;
  max: number | null;
};

export type AttributeValue = string | number | boolean | string[] | RangeValue | null;

export type AttributeValues = Record<string, AttributeValue>;

export type AttributeDefinition = {
  key: string;
  groupKey: string | null;
  valueType: ValueType;
  unit: AttributeUnit | null;
  label: string;
  help: string | null;
  required: RequiredLevel;
  min: number | null;
  max: number | null;
  step: number | null;
  maxLength: number | null;
  pattern: string | null;
  optionSet: string | null;
  dependsOnKey: string | null;
  filterable: FilterableKind;
  searchableWeight: number | null;
  sortable: boolean;
  sensitive: boolean;
  fact: boolean;
  showOnCard: boolean;
  cardPosition: number | null;
  showOnDetail: boolean;
  position: number;
  filterPosition: number | null;
  aiHint: string | null;
  version: number;
};

export type AttributeGroup = {
  key: string;
  label: string;
  position: number;
};

export type AttributeGroupSection = AttributeGroup & {
  attributes: AttributeDefinition[];
};
