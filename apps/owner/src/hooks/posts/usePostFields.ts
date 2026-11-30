import { useState } from 'react';
import type { Post } from '@/types/posts/posts';

export type PostFieldValues = {
  titleEn: string;
  titleFr: string;
  descriptionEn: string;
  descriptionFr: string;
  price: string;
  priceOnRequest: boolean;
  area: string;
  plotArea: string;
  bedrooms: string;
  bathrooms: string;
  rooms: string;
  documentType: string;
};

export const EMPTY_FIELDS: PostFieldValues = {
  titleEn: '', titleFr: '', descriptionEn: '', descriptionFr: '', price: '', priceOnRequest: false,
  area: '', plotArea: '', bedrooms: '', bathrooms: '', rooms: '', documentType: '',
};

const text = (value: number | string | null | undefined) => (value === null || value === undefined ? '' : String(value));
const number = (value: string) => (value.trim() === '' || Number.isNaN(Number(value)) ? null : Number(value));

export const fieldsFromAd = (post: Post): PostFieldValues => ({
  titleEn: post.titleEn,
  titleFr: post.titleFr,
  descriptionEn: post.descriptionEn,
  descriptionFr: post.descriptionFr,
  price: (post.price ?? '').replace(/\.00$/, ''),
  priceOnRequest: post.priceOnRequest,
  area: text(post.areaSqm),
  plotArea: text(post.plotAreaSqm),
  bedrooms: text(post.bedrooms),
  bathrooms: text(post.bathrooms),
  rooms: text(post.rooms),
  documentType: text(post.documentType),
});

export const fieldsFromRevision = (revision: { titleEn: string; titleFr: string; descriptionEn: string; descriptionFr: string; price?: string | null; priceOnRequest?: boolean; areaSqm?: number | null; plotAreaSqm?: number | null; bedrooms?: number | null; bathrooms?: number | null; rooms?: number | null; documentType?: string | null }): PostFieldValues => ({
  titleEn: revision.titleEn,
  titleFr: revision.titleFr,
  descriptionEn: revision.descriptionEn,
  descriptionFr: revision.descriptionFr,
  price: (revision.price ?? '').replace(/\.00$/, ''),
  priceOnRequest: revision.priceOnRequest ?? false,
  area: text(revision.areaSqm),
  plotArea: text(revision.plotAreaSqm),
  bedrooms: text(revision.bedrooms),
  bathrooms: text(revision.bathrooms),
  rooms: text(revision.rooms),
  documentType: text(revision.documentType),
});

export const fieldsBody = (values: PostFieldValues) => ({
  titleEn: values.titleEn.trim(),
  titleFr: values.titleFr.trim(),
  descriptionEn: values.descriptionEn,
  descriptionFr: values.descriptionFr,
  price: values.priceOnRequest ? '' : values.price.trim(),
  priceOnRequest: values.priceOnRequest,
  areaSqm: number(values.area),
  plotAreaSqm: number(values.plotArea),
  bedrooms: number(values.bedrooms),
  bathrooms: number(values.bathrooms),
  rooms: number(values.rooms),
  documentType: values.documentType.trim() || null,
});

export const usePostFields = (initial: PostFieldValues = EMPTY_FIELDS) => {
  const [values, setValues] = useState<PostFieldValues>(initial);
  const set = (key: keyof PostFieldValues) => (value: string) => setValues((current) => ({ ...current, [key]: value }));
  const setPriceOnRequest = (value: boolean) => setValues((current) => ({ ...current, priceOnRequest: value, price: value ? '' : current.price }));
  return { values, setValues, set, setPriceOnRequest, reset: (next: PostFieldValues = EMPTY_FIELDS) => setValues(next) };
};

export type PostFieldsView = ReturnType<typeof usePostFields>;
