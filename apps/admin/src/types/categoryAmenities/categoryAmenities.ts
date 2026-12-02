import type { components } from '@mungini/api';

export type CategoryAmenities = components['schemas']['CategoryAmenitiesView'];
export type AmenityGroupChoice = components['schemas']['AmenityGroupChoice'];
export type AmenityChoice = components['schemas']['AmenityChoice'];

export type RequestResult<T> = { data: T | null; error: string | null };

export const CATEGORY_AMENITY_ERROR_CODES = ['FORBIDDEN', 'PERMISSION_MISSING', 'CATEGORY_NOT_FOUND', 'CATEGORY_AMENITY_UNKNOWN'] as const;
