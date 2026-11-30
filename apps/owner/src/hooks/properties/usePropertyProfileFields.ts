import { useState } from 'react';

export type PropertyProfile = {
  neighborhood: string;
  addressLine: string;
  latitude: string;
  longitude: string;
  houseRulesEn: string;
  houseRulesFr: string;
  petsPolicy: string;
  smokingPolicy: string;
  guestContactPhone: string;
  guestContactEmail: string;
  amenities: string[];
};

export const EMPTY_PROFILE: PropertyProfile = {
  neighborhood: '', addressLine: '', latitude: '', longitude: '', houseRulesEn: '', houseRulesFr: '',
  petsPolicy: '', smokingPolicy: '', guestContactPhone: '', guestContactEmail: '', amenities: [],
};

const text = (value: number | null | undefined) => (value === null || value === undefined ? '' : String(value));

export const profileFrom = (value: {
  neighborhood?: string | null; addressLine?: string | null; latitude?: number | null; longitude?: number | null;
  houseRulesEn?: string | null; houseRulesFr?: string | null; petsPolicy?: string | null; smokingPolicy?: string | null;
  guestContactPhone?: string | null; guestContactEmail?: string | null; amenities?: string[] | null;
}): PropertyProfile => ({
  neighborhood: value.neighborhood ?? '',
  addressLine: value.addressLine ?? '',
  latitude: text(value.latitude),
  longitude: text(value.longitude),
  houseRulesEn: value.houseRulesEn ?? '',
  houseRulesFr: value.houseRulesFr ?? '',
  petsPolicy: value.petsPolicy ?? '',
  smokingPolicy: value.smokingPolicy ?? '',
  guestContactPhone: value.guestContactPhone ?? '',
  guestContactEmail: value.guestContactEmail ?? '',
  amenities: value.amenities ?? [],
});

export const usePropertyProfileFields = (initial: PropertyProfile = EMPTY_PROFILE) => {
  const [values, setValues] = useState<PropertyProfile>(initial);
  const set = <K extends keyof PropertyProfile>(key: K) => (value: PropertyProfile[K]) => setValues((current) => ({ ...current, [key]: value }));
  const setLocation = (latitude: string, longitude: string) => setValues((current) => ({ ...current, latitude, longitude }));
  const setAmenities = (amenities: string[]) => setValues((current) => ({ ...current, amenities }));
  const reset = (next: PropertyProfile = EMPTY_PROFILE) => setValues(next);
  const emailValid = !values.guestContactEmail.trim() || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.guestContactEmail.trim());
  return {
    values, setValues, set, setLocation, setAmenities, reset, emailValid,
    body: {
      neighborhood: values.neighborhood.trim(),
      addressLine: values.addressLine.trim(),
      latitude: values.latitude.trim() ? Number(values.latitude) : null,
      longitude: values.longitude.trim() ? Number(values.longitude) : null,
      houseRulesEn: values.houseRulesEn,
      houseRulesFr: values.houseRulesFr,
      petsPolicy: values.petsPolicy || null,
      smokingPolicy: values.smokingPolicy || null,
      guestContactPhone: values.guestContactPhone.trim(),
      guestContactEmail: values.guestContactEmail.trim(),
      amenities: values.amenities,
    },
  };
};

export type PropertyProfileFieldsView = ReturnType<typeof usePropertyProfileFields>;
