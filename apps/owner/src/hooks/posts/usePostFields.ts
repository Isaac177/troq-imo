import { useState } from 'react';
import type { Post } from '@/types/posts/posts';

export type PostFieldValues = {
  titleEn: string;
  titleFr: string;
  descriptionEn: string;
  descriptionFr: string;
  price: string;
  area: string;
  plotArea: string;
  bedrooms: string;
  bathrooms: string;
  rooms: string;
  documentType: string;
};

export const EMPTY_FIELDS: PostFieldValues = {
  titleEn: '', titleFr: '', descriptionEn: '', descriptionFr: '', price: '',
  area: '', plotArea: '', bedrooms: '', bathrooms: '', rooms: '', documentType: '',
};

const text = (value: number | string | null | undefined) => (value === null || value === undefined ? '' : String(value));
const number = (value: string) => (value.trim() === '' || Number.isNaN(Number(value)) ? null : Number(value));

export const fieldsFromAd = (post: Post): PostFieldValues => ({
  titleEn: post.titleEn,
  titleFr: post.titleFr,
  descriptionEn: post.descriptionEn,
  descriptionFr: post.descriptionFr,
  price: post.price.replace(/\.00$/, ''),
  area: text(post.areaSqm),
  plotArea: text(post.plotAreaSqm),
  bedrooms: text(post.bedrooms),
  bathrooms: text(post.bathrooms),
  rooms: text(post.rooms),
  documentType: text(post.documentType),
});

export const fieldsBody = (values: PostFieldValues) => ({
  titleEn: values.titleEn.trim(),
  titleFr: values.titleFr.trim(),
  descriptionEn: values.descriptionEn,
  descriptionFr: values.descriptionFr,
  price: values.price.trim(),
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
  return { values, setValues, set, reset: (next: PostFieldValues = EMPTY_FIELDS) => setValues(next) };
};

export type PostFieldsView = ReturnType<typeof usePostFields>;
