import type { ObservedPost } from './types';

type Raw = {
  id: string;
  status: string;
  listingType: string | null;
  price: { cdf: string | null };
  translations: { locale: string; title: string; description: string }[];
  title: string;
  description: string;
  attributes: Record<string, unknown>;
};

const number = (value: unknown) => (typeof value === 'number' ? value : value === undefined || value === null || value === '' ? null : Number(value));

const text = (raw: Raw, locale: string, field: 'title' | 'description') => raw.translations.find((entry) => entry.locale === locale)?.[field] ?? '';

export const toPost = (raw: Raw): ObservedPost => ({
  id: raw.id,
  status: raw.status,
  listingType: raw.listingType ?? '',
  price: raw.price.cdf ?? '',
  titleEn: text(raw, 'en', 'title'),
  titleFr: text(raw, 'fr', 'title'),
  descriptionEn: text(raw, 'en', 'description'),
  descriptionFr: text(raw, 'fr', 'description'),
  areaSqm: number(raw.attributes.area_m2),
  plotAreaSqm: number(raw.attributes.plot_area_m2),
  bedrooms: number(raw.attributes.bedrooms),
  bathrooms: number(raw.attributes.bathrooms),
  rooms: number(raw.attributes.rooms),
  documentType: typeof raw.attributes.document_type === 'string' ? raw.attributes.document_type : null,
});
