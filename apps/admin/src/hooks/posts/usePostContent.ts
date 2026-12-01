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
  const area = (value: Raw) => formatNumber(value, language, Number(value) % 1 === 0 ? 0 : 2);
  const fact = (key: string, own: Raw, effective: Raw, format: (value: Raw) => string): PostFact => {
    const hasOwn = isSet(own);
    const shown = hasOwn ? own : effective;
    return { key, label: t(key), value: isSet(shown) ? format(shown) : t('notStated'), source: !isSet(shown) ? '' : hasOwn ? t('fromPost') : t('fromProperty') };
  };
  const typeCode = post.propertyType || property?.propertyType || '';
  const facts: PostFact[] = [
    { key: 'propertyType', label: t('propertyType'), value: typeCode ? lookup('propertyTypes', typeCode) : t('notStated'), source: typeCode ? (post.propertyType ? t('fromPost') : t('fromProperty')) : '' },
    fact('area', post.areaSqm, post.effectiveAreaSqm, area),
    fact('plotArea', post.plotAreaSqm, post.effectivePlotAreaSqm, area),
    fact('bedrooms', post.bedrooms, post.effectiveBedrooms, count),
    fact('bathrooms', post.bathrooms, post.effectiveBathrooms, count),
    fact('rooms', post.rooms, post.effectiveRooms, count),
    fact('documentType', post.documentType, post.effectiveDocumentType, (value) => lookup('documentTypes', String(value))),
  ];
  if (property?.furnishedState) facts.push({ key: 'furnished', label: t('furnished'), value: lookup('furnishedOptions', property.furnishedState), source: t('fromProperty') });
  if (isSet(property?.parkingSpaces)) facts.push({ key: 'parking', label: t('parking'), value: count(property?.parkingSpaces), source: t('fromProperty') });
  if (property?.availableFrom) facts.push({ key: 'availableFrom', label: t('availableFrom'), value: property.availableFrom.split('-').reverse().join('/'), source: t('fromProperty') });

  const lines = (entries: [string, string | null | undefined][]): PostLine[] => entries.filter(([, text]) => text).map(([label, text]) => ({ label, text: String(text) }));
  const codes = Array.isArray(post.amenities) ? post.amenities.map(String) : [];

  return {
    kind: labels.kind(post.offerKind),
    price: labels.price(post),
    facts,
    titles: lines([[t('titleEn'), post.titleEn], [t('titleFr'), post.titleFr]]),
    descriptions: lines([[t('descriptionEn'), post.descriptionEn], [t('descriptionFr'), post.descriptionFr]]),
    place: lines([[t('city'), post.city], [t('neighborhood'), post.neighborhood], [t('addressLine'), post.addressLine]]),
    rules: lines([
      [t('houseRulesEn'), post.houseRulesEn], [t('houseRulesFr'), post.houseRulesFr],
      [t('pets'), post.petsPolicy ? lookup('policies', post.petsPolicy) : ''], [t('smoking'), post.smokingPolicy ? lookup('policies', post.smokingPolicy) : ''],
    ]),
    amenities: codes.map((code) => ({ code, name: catalog[code]?.name ?? pretty(code), icon: catalog[code]?.icon ?? '' })),
    labels: { details: t('facts'), location: t('location'), amenities: t('amenities'), descriptions: t('description'), noAmenities: t('noAmenities') },
  };
};

export type PostContentView = NonNullable<ReturnType<typeof usePostContent>>;
