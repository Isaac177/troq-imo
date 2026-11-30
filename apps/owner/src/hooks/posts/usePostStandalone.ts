import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useAmenities } from '@/hooks/properties/useAmenities';
import { EMPTY_PROFILE, profileFrom, usePropertyProfileFields } from '@/hooks/properties/usePropertyProfileFields';
import type { ProductSummary } from '@/types/product/product';

export const usePostStandalone = (catalog: ProductSummary['propertyTypes']) => {
  const { i18n } = useTranslation('ownerPostEditor');
  const french = i18n.language.startsWith('fr');
  const [propertyType, setPropertyType] = useState('');
  const profile = usePropertyProfileFields();
  const amenities = useAmenities(profile.values.amenities, profile.setAmenities);
  const selected = catalog.find((item) => item.code === propertyType) ?? null;
  const typeOptions = catalog.map((item) => ({
    value: item.code,
    label: french ? item.nameFr || item.nameEn : item.nameEn || item.nameFr,
  }));
  const values = profile.values;
  const body = {
    propertyType,
    neighborhood: values.neighborhood.trim(),
    addressLine: values.addressLine.trim(),
    latitude: values.latitude.trim() ? Number(values.latitude) : null,
    longitude: values.longitude.trim() ? Number(values.longitude) : null,
    amenities: values.amenities,
    houseRulesEn: values.houseRulesEn,
    houseRulesFr: values.houseRulesFr,
    petsPolicy: values.petsPolicy || null,
    smokingPolicy: values.smokingPolicy || null,
  };
  const ready = Boolean(propertyType && values.neighborhood.trim());
  const hydrate = (post: { propertyType?: string | null } & Parameters<typeof profileFrom>[0]) => {
    setPropertyType(post.propertyType ?? '');
    profile.reset(profileFrom(post));
  };
  const reset = () => {
    setPropertyType('');
    profile.reset(EMPTY_PROFILE);
  };
  return { propertyType, setPropertyType, selected, typeOptions, profile, amenities, body, ready, reset, hydrate };
};

export type PostStandaloneView = ReturnType<typeof usePostStandalone>;
