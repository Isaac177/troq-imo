import { useTranslation } from '@mungini/i18n';

export const usePostLocationLabels = () => {
  const { t } = useTranslation('ownerPosts');
  const text = t as unknown as (key: string) => string;
  return {
    city: text('city'), neighborhood: text('neighborhood'), addressLine: text('addressLine'), locationPrivacy: text('locationPrivacy'),
    approximateMap: text('approximateMap'), mapHint: text('mapHint'), useCurrentLocation: text('useCurrentLocation'),
    locationDenied: text('locationDenied'), latitude: text('latitude'), longitude: text('longitude'),
    propertyType: text('propertyType'), selectType: text('selectPropertyType'), houseRulesEn: text('houseRulesEn'),
    houseRulesFr: text('houseRulesFr'), petsPolicy: text('petsPolicy'), smokingPolicy: text('smokingPolicy'),
    pets: ['NOT_ALLOWED', 'ALLOWED', 'ON_REQUEST'].map((value) => ({ value, label: text(`petsOptions.${value}`) })),
    smoking: ['NOT_ALLOWED', 'ALLOWED'].map((value) => ({ value, label: text(`smokingOptions.${value}`) })),
  };
};
