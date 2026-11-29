import { formatCdf } from '@mungini/utils';
import type { PublicOfferDetail, PublicOfferItem } from '@/services/guest/offers.server';

type Titled = Pick<PublicOfferItem, 'titleEn' | 'titleFr' | 'propertyNameEn' | 'propertyNameFr' | 'descriptionEn' | 'descriptionFr' | 'price' | 'pricePeriod'>;

export const pick = (language: string, fr: string, en: string) => (language === 'fr' ? fr || en : en || fr);

export const postTitle = (post: Titled, language: string) =>
  pick(language, post.titleFr, post.titleEn) || pick(language, post.propertyNameFr, post.propertyNameEn);

export const postDescription = (post: Titled, language: string) => pick(language, post.descriptionFr, post.descriptionEn);

export const postPrice = (post: Titled, language: string, perMonth: string) =>
  `${formatCdf(post.price, language, 0)}${post.pricePeriod === 'MONTH' ? ` ${perMonth}` : ''}`;

export const detailFacts = (post: PublicOfferDetail, label: (key: string) => string) => [
  { key: 'area', label: label('area'), value: post.areaSqm },
  { key: 'plotArea', label: label('plotArea'), value: post.plotAreaSqm },
  { key: 'bedrooms', label: label('bedrooms'), value: post.bedrooms },
  { key: 'bathrooms', label: label('bathrooms'), value: post.bathrooms },
  { key: 'rooms', label: label('rooms'), value: post.rooms },
  { key: 'documentType', label: label('documentType'), value: post.documentType },
].filter((fact) => fact.value !== null && fact.value !== undefined && fact.value !== '');

export const slugTitle = (post: Titled) => post.titleEn || post.propertyNameEn || post.titleFr || post.propertyNameFr;
