import { formatCdf, formatNumber } from '@mungini/utils';
import type { PostFieldValues } from '@/hooks/posts/usePostFields';

export type PostAssistContextInput = {
  values: PostFieldValues;
  language: string;
  offerKind: string;
  propertyType: string;
  documentType: string;
  priceOnRequest: string;
  pets: string;
  smoking: string;
  amenities: string[];
  neighborhood: string;
  addressLine: string;
  houseRulesEn: string;
  houseRulesFr: string;
};

const sized = (value: string, unit: string, language: string) => (value.trim() ? `${formatNumber(Number(value), language)} ${unit}` : '');
const counted = (value: string, language: string) => (value.trim() ? formatNumber(Number(value), language, 0) : '');

export const postAssistContext = (input: PostAssistContextInput): Record<string, string> => {
  const { values, language } = input;
  const entries: Record<string, string> = {
    titleEn: values.titleEn,
    titleFr: values.titleFr,
    descriptionEn: values.descriptionEn,
    descriptionFr: values.descriptionFr,
    offerKind: input.offerKind,
    propertyType: input.propertyType,
    documentType: input.documentType,
    price: values.priceOnRequest ? input.priceOnRequest : values.price.trim() ? formatCdf(values.price, language, 0) : '',
    areaSqm: sized(values.area, 'm²', language),
    plotAreaSqm: sized(values.plotArea, 'm²', language),
    bedrooms: counted(values.bedrooms, language),
    bathrooms: counted(values.bathrooms, language),
    rooms: counted(values.rooms, language),
    amenities: input.amenities.join(', '),
    petsPolicy: input.pets,
    smokingPolicy: input.smoking,
    neighborhood: input.neighborhood,
    addressLine: input.addressLine,
    houseRulesEn: input.houseRulesEn,
    houseRulesFr: input.houseRulesFr,
  };
  return Object.fromEntries(Object.entries(entries).filter(([, value]) => value.trim() !== ''));
};
