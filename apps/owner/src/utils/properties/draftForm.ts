import type { PropertyProfile } from '@/hooks/properties/usePropertyProfileFields';

const read = (form: Record<string, unknown>, key: string) => (typeof form[key] === 'string' ? (form[key] as string) : '');

export const profileFromDraft = (form: Record<string, unknown>): PropertyProfile => ({
  neighborhood: read(form, 'neighborhood'),
  addressLine: read(form, 'addressLine'),
  latitude: read(form, 'latitude'),
  longitude: read(form, 'longitude'),
  houseRulesEn: read(form, 'houseRulesEn'),
  houseRulesFr: read(form, 'houseRulesFr'),
  petsPolicy: read(form, 'petsPolicy'),
  smokingPolicy: read(form, 'smokingPolicy'),
  guestContactPhone: read(form, 'guestContactPhone'),
  guestContactEmail: read(form, 'guestContactEmail'),
  amenities: Array.isArray(form.amenities) ? form.amenities.filter((item): item is string => typeof item === 'string') : [],
});

export const textFromDraft = read;
