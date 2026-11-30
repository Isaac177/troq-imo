import { formatCdf, formatNumber } from '@mungini/utils';
import type { PublicOfferDetail, PublicOfferItem } from '@/services/guest/offers.server';

type ExtraFacts = { furnishedState?: string | null; parkingSpaces?: number | null; availableFrom?: string | null; depositMonths?: number | null; minimumLeaseMonths?: number | null; floorNumber?: number | null; totalFloors?: number | null; yearBuilt?: number | null; buildingCondition?: string | null; waterSupply?: string | null; electricitySupply?: string | null; hasGuard?: boolean | null; hasFence?: boolean | null; hasCamera?: boolean | null; fencedPlot?: boolean | null; roadAccess?: string | null; distanceToMainRoadM?: number | null };
type Titled = Pick<PublicOfferItem, 'titleEn' | 'titleFr' | 'propertyNameEn' | 'propertyNameFr' | 'descriptionEn' | 'descriptionFr' | 'price' | 'pricePeriod'> & { priceOnRequest?: boolean } & ExtraFacts;

export const pick = (language: string, fr: string, en: string) => (language === 'fr' ? fr || en : en || fr);

export const postTitle = (post: Titled, language: string) =>
  pick(language, post.titleFr, post.titleEn) || pick(language, post.propertyNameFr, post.propertyNameEn);

export const postDescription = (post: Titled, language: string) => pick(language, post.descriptionFr, post.descriptionEn);

export const postPrice = (post: Titled, language: string, perMonth: string, onRequest: string) => {
  if (post.priceOnRequest) return onRequest;
  const amount = formatCdf(post.price, language, 0);
  return post.pricePeriod === 'MONTH' ? `${amount} ${perMonth}` : amount;
};

export const detailFacts = (post: PublicOfferDetail & ExtraFacts, label: (key: string) => string) => [
  { key: 'area', label: label('area'), value: post.areaSqm },
  { key: 'plotArea', label: label('plotArea'), value: post.plotAreaSqm },
  { key: 'bedrooms', label: label('bedrooms'), value: post.bedrooms },
  { key: 'bathrooms', label: label('bathrooms'), value: post.bathrooms },
  { key: 'rooms', label: label('rooms'), value: post.rooms },
  { key: 'documentType', label: label('documentType'), value: post.documentType },
  { key: 'furnished', label: label('furnished'), value: post.furnishedState ? label(`furnishedOptions.${post.furnishedState}`) : null },
  { key: 'parking', label: label('parking'), value: post.parkingSpaces },
  { key: 'floor', label: label('floor'), value: post.floorNumber },
  { key: 'totalFloors', label: label('totalFloors'), value: post.totalFloors },
  { key: 'yearBuilt', label: label('yearBuilt'), value: post.yearBuilt },
  { key: 'condition', label: label('condition'), value: post.buildingCondition ? label(`conditionOptions.${post.buildingCondition}`) : null },
  { key: 'water', label: label('water'), value: post.waterSupply ? label(`waterOptions.${post.waterSupply}`) : null },
  { key: 'electricity', label: label('electricity'), value: post.electricitySupply ? label(`electricityOptions.${post.electricitySupply}`) : null },
  { key: 'guard', label: label('guard'), value: post.hasGuard === true ? label('yes') : null },
  { key: 'fence', label: label('fence'), value: post.hasFence === true ? label('yes') : null },
  { key: 'camera', label: label('camera'), value: post.hasCamera === true ? label('yes') : null },
  { key: 'fencedPlot', label: label('fencedPlot'), value: post.fencedPlot === true ? label('yes') : null },
  { key: 'roadAccess', label: label('roadAccess'), value: post.roadAccess ? label(`roadOptions.${post.roadAccess}`) : null },
  { key: 'distanceToMainRoad', label: label('distanceToMainRoad'), value: post.distanceToMainRoadM },
  { key: 'availableFrom', label: label('availableFrom'), value: post.availableFrom ? post.availableFrom.split('-').reverse().join('/') : null },
  { key: 'depositMonths', label: label('depositMonths'), value: post.depositMonths },
  { key: 'minLeaseMonths', label: label('minLeaseMonths'), value: post.minimumLeaseMonths },
].filter((fact) => fact.value !== null && fact.value !== undefined && fact.value !== '');

export const slugTitle = (post: Titled) => post.titleEn || post.propertyNameEn || post.titleFr || post.propertyNameFr;


export const postCardFacts = (post: PublicOfferItem & ExtraFacts, language: string, label: (key: string) => string) => {
  const parts: string[] = [];
  if (post.propertyType === 'PLOT' && post.plotAreaSqm) parts.push(`${formatNumber(post.plotAreaSqm, language, 0)} ${label('plotArea')}`);
  else {
    if (post.bedrooms) parts.push(`${formatNumber(post.bedrooms, language, 0)} ${label('bedrooms')}`);
    if (post.areaSqm) parts.push(`${formatNumber(post.areaSqm, language, 0)} ${label('area')}`);
  }
  if (post.furnishedState) parts.push(label(`furnishedOptions.${post.furnishedState}`));
  if (post.availableFrom) parts.push(`${label('availableFrom')} ${post.availableFrom.split('-').reverse().join('/')}`);
  return parts.join(' · ');
};
