import type { components } from '@mungini/api';

export type CategoryMount = components['schemas']['MountView'];
export type CreateMountBody = components['schemas']['CreateMountInput'];
export type UpdateMountBody = components['schemas']['UpdateMountInput'];
export type AttributeDefinition = components['schemas']['AdminDefinitionItem'];
export type AttributeGroup = components['schemas']['AdminGroupView'];

export const MOUNT_REQUIRED = ['ALWAYS', 'ON_PUBLISH', 'NEVER'] as const;
export type MountRequired = (typeof MOUNT_REQUIRED)[number];

export type MountTarget = 'attribute' | 'group';

export type MountDraft = {
  id: string | null;
  target: MountTarget;
  attributeKey: string;
  groupKey: string;
  label: string;
  required: MountRequired;
  position: string;
  showOnCard: boolean;
  cardPosition: string;
  showOnDetail: boolean;
  filterPosition: string;
  excluded: boolean;
};

export const MOUNT_ERROR_CODES = [
  'FORBIDDEN',
  'PERMISSION_MISSING',
  'CATEGORY_NOT_FOUND',
  'ATTRIBUTE_NOT_FOUND',
  'ATTRIBUTE_GROUP_NOT_FOUND',
  'ATTRIBUTE_MOUNT_NOT_FOUND',
  'ATTRIBUTE_MOUNT_TAKEN',
  'ATTRIBUTE_INVALID_FIELD',
] as const;
