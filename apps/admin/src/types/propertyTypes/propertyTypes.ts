import type { ImageDraft } from '@/types/catalogImages/catalogImages';
import type { components } from '@mungini/api';

export type PropertyType = components['schemas']['PropertyTypeView'];
export type PropertyTypeBody = components['schemas']['PropertyTypeInput'];

export type RequestResult<T> = { data: T | null; error: string | null };
export type PagedResult<T> = { items: T[]; total: number; page: number; pageSize: number };

export const PROPERTY_TYPE_FIELDS = [
  'area', 'plotArea', 'bedrooms', 'bathrooms', 'rooms', 'documentType', 'furnished', 'parking', 'floor', 'totalFloors', 'yearBuilt', 'condition',
  'water', 'electricity', 'guard', 'fence', 'camera', 'fencedPlot', 'roadAccess', 'distanceToMainRoad', 'availableFrom', 'depositMonths', 'minLeaseMonths',
] as const;

export const PROPERTY_TYPE_STATUSES = ['ACTIVE', 'RETIRED'] as const;

export type PropertyTypeDraft = ImageDraft & {
  code: string | null;
  nameEn: string;
  nameFr: string;
  icon: string;
  sortOrder: string;
  active: boolean;
  fields: string[];
  requiredFields: string[];
};

export type PropertyTypeQuery = { search: string; status: string; page: number; pageSize: number };

export const PROPERTY_TYPE_ERROR_CODES = [
  'FORBIDDEN',
  'PERMISSION_MISSING',
  'PROPERTY_TYPE_NOT_FOUND',
  'PROPERTY_TYPE_NAME_INVALID',
  'PROPERTY_TYPE_ICON_INVALID',
  'PROPERTY_TYPE_CODE_INVALID',
  'PROPERTY_TYPE_CODE_EXHAUSTED',
  'PROPERTY_TYPE_FIELD_UNKNOWN',
  'PROPERTY_TYPE_IN_USE',
  'PROPERTY_TYPE_FIELD_IN_USE',
  'PROPERTY_TYPE_REQUIRED_FIELD_NOT_DECLARED',
  'PROPERTY_TYPE_REQUIRED_FIELD_UNKNOWN',
] as const;
