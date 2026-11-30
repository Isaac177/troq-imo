import { fieldsBody, type PostFieldValues } from '@/hooks/posts/usePostFields';
import type { PostCreateBody, PostUpdateBody } from '@/types/posts/posts';

export type StandaloneBody = {
  propertyType: string;
  neighborhood: string;
  addressLine: string;
  latitude: number | null;
  longitude: number | null;
  amenities: string[];
  houseRulesEn: string;
  houseRulesFr: string;
  petsPolicy: string | null;
  smokingPolicy: string | null;
};

export type DraftScope = {
  standalone: boolean;
  propertyId: string;
  offerKind: string;
  fallbackKind: string;
  features: StandaloneBody;
};

export type DraftState = { propertyId: string | null; offerKind: string };

const featureBody = (features: StandaloneBody) => ({
  ...(features.propertyType ? { propertyType: features.propertyType } : {}),
  neighborhood: features.neighborhood,
  addressLine: features.addressLine,
  ...(features.latitude !== null && features.longitude !== null ? { latitude: features.latitude, longitude: features.longitude } : {}),
  amenities: features.amenities,
  houseRulesEn: features.houseRulesEn,
  houseRulesFr: features.houseRulesFr,
  ...(features.petsPolicy ? { petsPolicy: features.petsPolicy } : {}),
  ...(features.smokingPolicy ? { smokingPolicy: features.smokingPolicy } : {}),
});

export const createDraftBody = (values: PostFieldValues, scope: DraftScope): PostCreateBody => ({
  ...fieldsBody(values),
  offerKind: scope.offerKind || scope.fallbackKind,
  ...(scope.standalone ? featureBody(scope.features) : scope.propertyId ? { propertyId: scope.propertyId } : {}),
});

export const updateDraftBody = (values: PostFieldValues, scope: DraftScope, draft: DraftState): Omit<PostUpdateBody, 'expectedVersion'> => {
  const body = fieldsBody(values);
  const numbers = { areaSqm: body.areaSqm, plotAreaSqm: body.plotAreaSqm, bedrooms: body.bedrooms, bathrooms: body.bathrooms, rooms: body.rooms, documentType: body.documentType };
  const cleared = Object.entries(numbers).filter(([, value]) => value === null).map(([key]) => key);
  const unlink = scope.standalone && draft.propertyId !== null ? ['propertyId'] : [];
  const priced = values.priceOnRequest || values.price.trim() !== '';
  return {
    titleEn: body.titleEn,
    titleFr: body.titleFr,
    descriptionEn: body.descriptionEn,
    descriptionFr: body.descriptionFr,
    ...(priced ? { price: body.price, priceOnRequest: body.priceOnRequest } : {}),
    ...Object.fromEntries(Object.entries(numbers).filter(([, value]) => value !== null)),
    clearFields: [...cleared, ...unlink],
    ...(scope.offerKind && scope.offerKind !== draft.offerKind ? { offerKind: scope.offerKind } : {}),
    ...(!scope.standalone && scope.propertyId && scope.propertyId !== draft.propertyId ? { propertyId: scope.propertyId } : {}),
    ...(scope.standalone ? featureBody(scope.features) : {}),
  };
};
