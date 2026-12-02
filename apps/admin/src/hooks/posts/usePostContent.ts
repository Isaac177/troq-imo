import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { formatNumber } from '@mungini/utils';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import { getProperty, listAmenities } from '@/services/properties/properties.api';
import type { AdminPropertyDetail } from '@/types/properties/properties';
import type { PostDetail } from '@/types/posts/posts';

type Raw = number | string | null | undefined;
export type PostFact = { key: string; label: string; value: string; source: string };
export type PostLine = { label: string; text: string };

const isSet = (value: Raw) => value !== null && value !== undefined && value !== '';
const HIDDEN = ['amenities', 'address_note', 'pets_policy', 'smoking_policy'];
const KNOWN: Record<string, string> = { area_m2: 'area', plot_area_m2: 'plotArea', bedrooms: 'bedrooms', bathrooms: 'bathrooms', rooms: 'rooms', document_type: 'documentType' };
const pretty = (code: string) => code.replace(/_/g, ' ').toLowerCase().replace(/^./, (letter) => letter.toUpperCase());

export const usePostContent = (post: PostDetail | null) => {
  const labels = usePostLabels();
  const { client } = useSession();
  const t = labels.t;
  const language = labels.language;
  const [property, setProperty] = useState<AdminPropertyDetail | null>(null);
  const [catalog, setCatalog] = useState<Record<string, { name: string; icon: string }>>({});
  const propertyId = post?.propertyId ?? null;

  useEffect(() => {
    let active = true;
    setProperty(null);
    if (propertyId) void getProperty(client, propertyId).then((result) => { if (active) setProperty(result.data); }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, propertyId]);

  useEffect(() => {
    let active = true;
    void listAmenities(client, language.startsWith('fr') ? 'fr' : 'en').then(({ data }) => {
      if (active && data) setCatalog(Object.fromEntries(data.data.items.map((item) => [item.code, { name: item.name, icon: item.icon }])));
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, language]);

  if (!post) return null;

  const lookup = (group: string, code: string) => {
    const key = `${group}.${code}`;
    const text = t(key);
    return text === key ? pretty(code) : text;
  };
  const count = (value: Raw) => formatNumber(value, language, 0);
  const attributes = post.attributes as Record<string, unknown>;
  const text = (key: string) => (typeof attributes[key] === 'string' ? String(attributes[key]) : '');
  const show = (key: string, value: unknown): string => {
    if (typeof value === 'number') return formatNumber(value, language, value % 1 === 0 ? 0 : 2);
    if (typeof value === 'boolean') return value ? t('yes') : t('no');
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value.split('-').reverse().join('/');
    if (key === 'document_type') return lookup('documentTypes', String(value));
    return String(value);
  };
  const facts: PostFact[] = [
    ...(post.categoryPath ? [{ key: 'category', label: t('category'), value: post.categoryPath.split('/').map(pretty).join(' / '), source: '' }] : []),
    ...Object.entries(attributes)
      .filter(([key, value]) => !HIDDEN.includes(key) && isSet(value as Raw) && typeof value !== 'object')
      .map(([key, value]) => ({ key, label: KNOWN[key] ? t(KNOWN[key]) : pretty(key), value: show(key, value), source: t('fromPost') })),
  ];
  if (property?.furnishedState) facts.push({ key: 'furnished', label: t('furnished'), value: lookup('furnishedOptions', property.furnishedState), source: t('fromProperty') });
  if (isSet(property?.parkingSpaces)) facts.push({ key: 'parking', label: t('parking'), value: formatNumber(property?.parkingSpaces, language, 0), source: t('fromProperty') });
  if (property?.availableFrom) facts.push({ key: 'availableFrom', label: t('availableFrom'), value: property.availableFrom.split('-').reverse().join('/'), source: t('fromProperty') });

  const lines = (entries: [string, string | null | undefined][]): PostLine[] => entries.filter(([, value]) => value).map(([label, value]) => ({ label, text: String(value) }));
  const localized = (field: 'title' | 'description') =>
    lines(post.translations.map((item): [string, string] => [`${t(`${field}Label`)} (${item.locale.toUpperCase()})`, item[field]]));
  const amenityCodes = Array.isArray(attributes.amenities) ? attributes.amenities.map(String) : [];
  const policy = (key: string) => (text(key) ? lookup('policies', text(key)) : '');

  return {
    kind: labels.kind(post.listingType),
    price: labels.price(post.price),
    facts,
    titles: localized('title'),
    descriptions: localized('description'),
    place: lines([[t('city'), post.city], [t('neighborhood'), language.startsWith('fr') ? post.regionNameFr : post.regionNameEn], [t('addressLine'), text('address_note')]]),
    rules: lines([[t('pets'), policy('pets_policy')], [t('smoking'), policy('smoking_policy')]]),
    amenities: amenityCodes.map((code) => ({ code, name: catalog[code]?.name ?? pretty(code), icon: catalog[code]?.icon ?? '' })),
    labels: { details: t('facts'), location: t('location'), amenities: t('amenities'), descriptions: t('description'), noAmenities: t('noAmenities') },
  };
};

export type PostContentView = NonNullable<ReturnType<typeof usePostContent>>;
