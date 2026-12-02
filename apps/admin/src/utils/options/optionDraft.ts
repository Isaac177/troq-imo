import { NO_PARENT, type CreateOptionBody, type OptionDraft, type OptionItem, type OptionLabel, type UpdateOptionBody } from '@/types/options/options';

const CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,63}$/;

export const codeOf = (value: string): string => value
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '')
  .toUpperCase()
  .replace(/[^A-Z0-9]+/g, '_')
  .replace(/^_+|_+$/g, '')
  .slice(0, 64);

export const newOption = (locales: string[]): OptionDraft => ({
  id: null,
  code: '',
  codeTouched: false,
  position: '0',
  status: 'ACTIVE',
  labels: Object.fromEntries(locales.map((code) => [code, ''])),
  parentSet: NO_PARENT,
  parentCode: '',
  hadParent: false,
});

export const optionFromRow = (row: OptionItem, locales: string[], setKey: string): OptionDraft => {
  const labels = Object.fromEntries(locales.map((code) => [code, '']));
  for (const item of row.labels) labels[item.locale] = item.label;
  const hasParent = Boolean(row.parentCode);
  return {
    id: row.id,
    code: row.code,
    codeTouched: true,
    position: String(row.position),
    status: row.status === 'RETIRED' ? 'RETIRED' : 'ACTIVE',
    labels,
    parentSet: hasParent ? row.parentSetKey ?? setKey : NO_PARENT,
    parentCode: row.parentCode ?? '',
    hadParent: hasParent,
  };
};

const labelsOf = (draft: OptionDraft): OptionLabel[] => Object.entries(draft.labels)
  .filter(([, label]) => label.trim() !== '')
  .map(([locale, label]) => ({ locale, label: label.trim() }));

const positionOf = (draft: OptionDraft) => Number(draft.position.trim() === '' ? '0' : draft.position);

const parentFields = (draft: OptionDraft, setKey: string) => (draft.parentSet === NO_PARENT || !draft.parentCode
  ? {}
  : { parentCode: draft.parentCode, ...(draft.parentSet === setKey ? {} : { parentSetKey: draft.parentSet }) });

export const validateOption = (draft: OptionDraft): string | null => {
  if (!(draft.labels.en ?? '').trim()) return 'labelRequired';
  if (!CODE_PATTERN.test(draft.code)) return 'codeInvalid';
  const position = positionOf(draft);
  if (!Number.isInteger(position) || position < 0 || position > 1_000_000) return 'positionInvalid';
  if (draft.parentSet !== NO_PARENT && !draft.parentCode) return 'parentRequired';
  return null;
};

export const createOptionBody = (draft: OptionDraft, setKey: string): CreateOptionBody => ({
  code: draft.code,
  position: positionOf(draft),
  labels: labelsOf(draft),
  ...parentFields(draft, setKey),
});

export const updateOptionBody = (draft: OptionDraft, setKey: string): UpdateOptionBody => ({
  position: positionOf(draft),
  status: draft.status,
  labels: labelsOf(draft),
  ...parentFields(draft, setKey),
  ...(draft.hadParent && (draft.parentSet === NO_PARENT || !draft.parentCode) ? { clearParent: true } : {}),
});
