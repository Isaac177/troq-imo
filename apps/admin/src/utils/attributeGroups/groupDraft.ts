import { slugKey } from '@/utils/attributes/definitionDraft';
import type { AttributeGroup, CreateGroupBody, GroupDraft, GroupTranslation, UpdateGroupBody } from '@/types/attributeGroups/groups';

const KEY_PATTERN = /^[a-z][a-z0-9_]{1,47}$/;

export { slugKey };

export const newGroup = (locales: string[]): GroupDraft => ({
  id: null,
  key: '',
  keyTouched: false,
  position: '0',
  status: 'ACTIVE',
  labels: Object.fromEntries(locales.map((code) => [code, ''])),
});

export const groupFromRow = (row: AttributeGroup, locales: string[]): GroupDraft => {
  const labels = Object.fromEntries(locales.map((code) => [code, '']));
  for (const item of row.translations) labels[item.locale] = item.label;
  return { id: row.id, key: row.key, keyTouched: true, position: String(row.position), status: row.status === 'RETIRED' ? 'RETIRED' : 'ACTIVE', labels };
};

const translationsOf = (draft: GroupDraft): GroupTranslation[] => Object.entries(draft.labels)
  .filter(([, label]) => label.trim() !== '')
  .map(([locale, label]) => ({ locale, label: label.trim() }));

const positionOf = (draft: GroupDraft) => Number(draft.position.trim() === '' ? '0' : draft.position);

export const validateGroup = (draft: GroupDraft): string | null => {
  if (!(draft.labels.en ?? '').trim()) return 'labelRequired';
  if (!KEY_PATTERN.test(draft.key)) return 'keyInvalid';
  const position = positionOf(draft);
  if (!Number.isInteger(position) || position < 0) return 'positionInvalid';
  return null;
};

export const createGroupBody = (draft: GroupDraft): CreateGroupBody => ({ key: draft.key, position: positionOf(draft), translations: translationsOf(draft) });

export const updateGroupBody = (draft: GroupDraft): UpdateGroupBody => ({ position: positionOf(draft), status: draft.status, translations: translationsOf(draft) });
