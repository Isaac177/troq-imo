import { formatNumber } from '@mungini/utils';

export type PropertyAssistContextInput = {
  language: string;
  nameEn: string;
  nameFr: string;
  propertyType: string;
  documentType: string;
  areaSqm: number | null;
  plotAreaSqm: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  rooms: number | null;
  amenities: string[];
  pets: string;
  smoking: string;
  neighborhood: string;
  addressLine: string;
  houseRulesEn: string;
  houseRulesFr: string;
};

export const propertyAssistContext = (input: PropertyAssistContextInput): Record<string, string> => {
  const count = (value: number | null) => (value === null ? '' : formatNumber(value, input.language, 0));
  const size = (value: number | null) => (value === null ? '' : `${formatNumber(value, input.language)} m²`);
  const entries: Record<string, string> = {
    nameEn: input.nameEn,
    nameFr: input.nameFr,
    propertyType: input.propertyType,
    documentType: input.documentType,
    areaSqm: size(input.areaSqm),
    plotAreaSqm: size(input.plotAreaSqm),
    bedrooms: count(input.bedrooms),
    bathrooms: count(input.bathrooms),
    rooms: count(input.rooms),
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
