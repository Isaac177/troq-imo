import {
  CHOICE_TYPES,
  NUMERIC_TYPES,
  TEXT_TYPES,
  type CreateDefinitionBody,
  type DefinitionDetail,
  type DefinitionDraft,
  type DefinitionTranslation,
  type LabelDraft,
  type UpdateDefinitionBody,
} from '@/types/attributes/definitions';

export const isNumericType = (type: string) => NUMERIC_TYPES.includes(type);
export const isChoiceType = (type: string) => CHOICE_TYPES.includes(type);
export const isTextType = (type: string) => TEXT_TYPES.includes(type);

export const filterModesFor = (type: string): string[] => {
  if (type === 'BOOLEAN') return ['NONE', 'BOOLEAN'];
  const modes = ['NONE', 'EQUALS', 'MULTI'];
  return isNumericType(type) || type === 'DATE' ? [...modes, 'RANGE'] : modes;
};

export const slugKey = (value: string): string => value
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '_')
  .replace(/^_+|_+$/g, '')
  .replace(/^[0-9]+/, '')
  .slice(0, 48);

const emptyLabel = (): LabelDraft => ({ label: '', help: '' });

export const newDefinition = (locales: string[]): DefinitionDraft => ({
  id: null,
  version: 0,
  key: '',
  keyTouched: false,
  valueType: 'TEXT',
  groupKey: '',
  unit: '',
  optionSetKey: '',
  dependsOnKey: '',
  min: '',
  max: '',
  step: '',
  maxLength: '',
  pattern: '',
  filterable: 'NONE',
  searchableWeight: '0',
  sortable: false,
  sensitive: false,
  fact: false,
  aiHint: '',
  position: '',
  status: 'ACTIVE',
  translations: Object.fromEntries(locales.map((locale) => [locale, emptyLabel()])),
});

const text = (value: number | null | undefined) => (value == null ? '' : String(value));

export const definitionFromDetail = (detail: DefinitionDetail, locales: string[]): DefinitionDraft => {
  const translations: Record<string, LabelDraft> = Object.fromEntries(locales.map((locale) => [locale, emptyLabel()]));
  for (const item of detail.translations) translations[item.locale] = { label: item.label, help: item.help ?? '' };
  return {
    id: detail.id,
    version: detail.version,
    key: detail.key,
    keyTouched: true,
    valueType: detail.valueType,
    groupKey: detail.groupKey,
    unit: detail.unit ?? '',
    optionSetKey: detail.optionSetKey ?? '',
    dependsOnKey: detail.dependsOnKey ?? '',
    min: text(detail.min),
    max: text(detail.max),
    step: text(detail.step),
    maxLength: text(detail.maxLength),
    pattern: detail.pattern ?? '',
    filterable: detail.filterable,
    searchableWeight: String(detail.searchableWeight),
    sortable: detail.sortable,
    sensitive: detail.sensitive,
    fact: detail.fact,
    aiHint: detail.aiHint ?? '',
    position: String(detail.position),
    status: detail.status === 'RETIRED' ? 'RETIRED' : 'ACTIVE',
    translations,
  };
};

const decimal = (value: string): number | null => (value.trim() === '' ? null : Number(value));
const textOrNull = (value: string): string | null => (value.trim() === '' ? null : value.trim());

export const writeLabels = (draft: DefinitionDraft): DefinitionTranslation[] => Object.entries(draft.translations)
  .filter(([, item]) => item.label.trim() !== '')
  .map(([locale, item]) => ({ locale, label: item.label.trim(), help: textOrNull(item.help) }));

export const validateDefinition = (draft: DefinitionDraft): string | null => {
  if (!draft.translations.en?.label.trim()) return 'labelRequired';
  if (!draft.id && !/^[a-z][a-z0-9_]{1,47}$/.test(draft.key)) return 'keyInvalid';
  if (!draft.groupKey) return 'groupRequired';
  if (isChoiceType(draft.valueType) && !draft.optionSetKey) return 'optionSetRequired';
  const numbers = [draft.min, draft.max, draft.step, draft.maxLength, draft.searchableWeight, draft.position].filter((value) => value.trim() !== '');
  if (numbers.some((value) => !Number.isFinite(Number(value)))) return 'numberInvalid';
  const low = decimal(draft.min);
  const high = decimal(draft.max);
  if (low !== null && high !== null && low > high) return 'rangeOrder';
  if (draft.pattern.trim()) {
    try {
      new RegExp(draft.pattern);
    } catch {
      return 'patternInvalid';
    }
  }
  return null;
};

const shared = (draft: DefinitionDraft) => {
  const numeric = isNumericType(draft.valueType);
  const textual = isTextType(draft.valueType);
  return {
    unit: numeric ? textOrNull(draft.unit) : null,
    dependsOnKey: isChoiceType(draft.valueType) ? textOrNull(draft.dependsOnKey) : null,
    min: numeric ? decimal(draft.min) : null,
    max: numeric ? decimal(draft.max) : null,
    step: numeric ? decimal(draft.step) : null,
    maxLength: textual ? decimal(draft.maxLength) : null,
    pattern: textual ? textOrNull(draft.pattern) : null,
    filterable: draft.filterable,
    searchableWeight: Number(draft.searchableWeight || 0),
    sortable: draft.sortable,
    sensitive: draft.sensitive,
    fact: draft.fact,
    aiHint: textOrNull(draft.aiHint),
    position: decimal(draft.position),
  };
};

export const createDefinitionBody = (draft: DefinitionDraft): CreateDefinitionBody => ({
  key: draft.key,
  groupKey: draft.groupKey,
  valueType: draft.valueType,
  optionSetKey: isChoiceType(draft.valueType) ? draft.optionSetKey : null,
  translations: writeLabels(draft),
  ...shared(draft),
});

export const updateDefinitionBody = (draft: DefinitionDraft): UpdateDefinitionBody => {
  const values = shared(draft);
  const clear = (['unit', 'dependsOnKey', 'min', 'max', 'step', 'maxLength', 'pattern', 'aiHint'] as const).filter((name) => values[name] === null);
  return {
    expectedVersion: draft.version,
    groupKey: draft.groupKey,
    optionSetKey: isChoiceType(draft.valueType) ? draft.optionSetKey : null,
    status: draft.status,
    translations: writeLabels(draft),
    clear: clear.length > 0 ? [...clear] : null,
    ...values,
  };
};
