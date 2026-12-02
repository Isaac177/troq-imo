import type { PropertyType, PropertyTypeBody, PropertyTypeDraft } from '@/types/propertyTypes/propertyTypes';

export const newPropertyType = (): PropertyTypeDraft => ({
  code: null,
  nameEn: '',
  nameFr: '',
  icon: 'Building2',
  imageUrl: null,
  imageFile: null,
  removeImage: false,
  sortOrder: '',
  active: true,
  fields: [],
  requiredFields: [],
});

export const propertyTypeFromRow = (row: PropertyType): PropertyTypeDraft => ({
  code: row.code,
  nameEn: row.nameEn,
  nameFr: row.nameFr,
  icon: row.icon,
  imageUrl: row.imageUrl ?? null,
  imageFile: null,
  removeImage: false,
  sortOrder: String(row.sortOrder),
  active: row.active,
  fields: row.fields,
  requiredFields: row.requiredFields,
});

export const validatePropertyType = (draft: PropertyTypeDraft): string | null => {
  if (!draft.nameEn.trim() || !draft.nameFr.trim()) return 'nameRequired';
  if (!draft.icon) return 'iconRequired';
  const order = draft.sortOrder.trim() === '' ? null : Number(draft.sortOrder);
  if (order !== null && !Number.isInteger(order)) return 'orderInvalid';
  return null;
};

export const propertyTypeBody = (draft: PropertyTypeDraft): PropertyTypeBody => {
  const order = draft.sortOrder.trim() === '' ? null : Number(draft.sortOrder);
  return {
    nameEn: draft.nameEn.trim(),
    nameFr: draft.nameFr.trim(),
    icon: draft.icon,
    active: draft.active,
    fields: draft.fields,
    requiredFields: draft.requiredFields.filter((field) => draft.fields.includes(field)),
    ...(order === null ? {} : { sortOrder: order }),
  };
};

export const rowBody = (row: PropertyType, active: boolean): PropertyTypeBody => propertyTypeBody({ ...propertyTypeFromRow(row), active });
