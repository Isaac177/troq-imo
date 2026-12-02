import type { components } from '@mungini/api';

export type City = components['schemas']['AdminCityView'];
export type CreateCityBody = components['schemas']['CreateCityInput'];
export type UpdateCityBody = components['schemas']['UpdateCityInput'];

export type RequestResult<T> = { data: T | null; error: string | null };
export type PagedResult<T> = { items: T[]; total: number; page: number; pageSize: number };

export const CITY_TIMEZONES = ['Africa/Kinshasa', 'Africa/Lubumbashi'] as const;
export const CITY_COUNTRIES = ['CD'] as const;
export const FALLBACK_LANGUAGES = ['fr', 'en'] as const;

export type CityDraft = {
  isEdit: boolean;
  code: string;
  codeTouched: boolean;
  countryCode: string;
  nameEn: string;
  nameFr: string;
  timezone: string;
  language: string;
  active: boolean;
  position: string;
  lat: string;
  lon: string;
  south: string;
  west: string;
  north: string;
  east: string;
};

export type CityQuery = { active: string; search: string; page: number; pageSize: number };

export const CITY_ERROR_CODES = [
  'FORBIDDEN',
  'PERMISSION_MISSING',
  'CITY_NOT_FOUND',
  'CITY_CODE_TAKEN',
  'CITY_FIELD_INVALID',
  'CITY_TIMEZONE_UNSUPPORTED',
  'CITY_LAST_ACTIVE',
] as const;
