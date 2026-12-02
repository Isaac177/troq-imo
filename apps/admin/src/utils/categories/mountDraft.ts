import type { CategoryMount, CreateMountBody, MountDraft, UpdateMountBody } from '@/types/categories/mounts';

export const emptyMount = (): MountDraft => ({
  id: null,
  target: 'attribute',
  attributeKey: '',
  groupKey: '',
  label: '',
  required: 'NEVER',
  position: '',
  showOnCard: false,
  cardPosition: '',
  showOnDetail: true,
  filterPosition: '',
  excluded: false,
});

export const mountToDraft = (row: CategoryMount): MountDraft => ({
  id: row.id,
  target: row.attributeKey ? 'attribute' : 'group',
  attributeKey: row.attributeKey ?? '',
  groupKey: row.groupKey ?? '',
  label: row.label,
  required: row.required === 'ALWAYS' || row.required === 'ON_PUBLISH' ? row.required : 'NEVER',
  position: String(row.position),
  showOnCard: row.showOnCard,
  cardPosition: row.cardPosition == null ? '' : String(row.cardPosition),
  showOnDetail: row.showOnDetail,
  filterPosition: row.filterPosition == null ? '' : String(row.filterPosition),
  excluded: row.excluded,
});

const integer = (value: string): number | null => (value.trim() === '' ? null : Number(value));

export const validateMount = (draft: MountDraft): string | null => {
  if (!draft.id && draft.target === 'attribute' && !draft.attributeKey) return 'attributeRequired';
  if (!draft.id && draft.target === 'group' && !draft.groupKey) return 'groupRequired';
  const numbers = [draft.position, draft.cardPosition, draft.filterPosition].filter((value) => value.trim() !== '');
  if (numbers.some((value) => !Number.isInteger(Number(value)) || Number(value) < 0)) return 'numberInvalid';
  if (draft.showOnCard && draft.cardPosition.trim() === '') return 'cardPositionRequired';
  return null;
};

export const createBody = (draft: MountDraft): CreateMountBody => ({
  attributeKey: draft.target === 'attribute' ? draft.attributeKey : null,
  groupKey: draft.target === 'group' ? draft.groupKey : null,
  position: integer(draft.position),
  required: draft.required,
  showOnCard: draft.showOnCard,
  cardPosition: draft.showOnCard ? integer(draft.cardPosition) : null,
  showOnDetail: draft.showOnDetail,
  filterPosition: integer(draft.filterPosition),
  excluded: draft.excluded,
  overrides: null,
});

export const updateBody = (draft: MountDraft): UpdateMountBody => {
  const clear: string[] = [];
  if (!draft.showOnCard || draft.cardPosition.trim() === '') clear.push('cardPosition');
  if (draft.filterPosition.trim() === '') clear.push('filterPosition');
  return {
    position: integer(draft.position),
    required: draft.required,
    showOnCard: draft.showOnCard,
    cardPosition: draft.showOnCard ? integer(draft.cardPosition) : null,
    showOnDetail: draft.showOnDetail,
    filterPosition: integer(draft.filterPosition),
    excluded: draft.excluded,
    overrides: null,
    clear: clear.length > 0 ? clear : null,
  };
};
