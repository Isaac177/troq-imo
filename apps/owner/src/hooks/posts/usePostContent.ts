import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { formatNumber } from '@mungini/utils';
import { useSession } from '@mungini/session';
import { getProduct } from '@/services/product/product.api';
import type { ProductSummary } from '@/types/product/product';
import { usePostDocumentTypes } from '@/hooks/posts/usePostDocumentTypes';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import { usePostPropertyFacts } from '@/hooks/posts/usePostPropertyFacts';
import type { Post } from '@/types/posts/posts';

type Raw = number | string | null | undefined;
export type PostFact = { key: string; label: string; value: string; sourceText: string };
export type PostLine = { label: string; text: string };
export type PostAmenity = { code: string; name: string; icon: string };

const isSet = (value: Raw) => value !== null && value !== undefined && value !== '';

export const usePostContent = (post: Post) => {
  const labels = usePostLabels();
  const { t: tEditor, i18n } = useTranslation('ownerPostEditor');
  const editor = tEditor as unknown as (key: string) => string;
  const t = labels.translate;
  const language = i18n.language;
  const fr = language.startsWith('fr');
  const { client } = useSession();
  const [product, setProduct] = useState<ProductSummary | null>(null);
  const { property, amenityNames, amenityIcons } = usePostPropertyFacts(post.propertyId, language);
  const documents = usePostDocumentTypes('');
  const documentLabel = (code: string) => documents.options.find((item) => item.value === code)?.label ?? code;

  useEffect(() => {
    let active = true;
    void getProduct(client).then((value) => {
      if (active) setProduct(value);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client]);

  const typeCode = post.propertyType || property?.propertyType || '';
  const typeEntry = product?.propertyTypes.find((item) => item.code === typeCode) ?? null;
  const typeName = typeEntry ? (fr ? typeEntry.nameFr || typeEntry.nameEn : typeEntry.nameEn || typeEntry.nameFr) : typeCode;

  const fact = (key: string, label: string, own: Raw, effective: Raw, format: (value: Raw) => string, documentFormat = false): PostFact => {
    const hasOwn = isSet(own);
    const source = hasOwn ? post : isSet(effective) ? property : null;
    const formatted = documentFormat && isSet(effective) ? documentLabel(String(effective)) : format(hasOwn ? own : effective);
    return {
      key,
      label,
      value: formatted || editor('notStated'),
      sourceText: source === post ? editor('fromPost') : source ? editor('fromProperty') : '',
    };
  };
  const area = (value: Raw) => formatNumber(value, language);
  const count = (value: Raw) => formatNumber(value, language, 0);

  const facts: PostFact[] = [
    { key: 'propertyType', label: t('propertyType'), value: typeName || editor('notStated'), sourceText: post.propertyType ? editor('fromPost') : property?.propertyType ? editor('fromProperty') : '' },
    fact('area', t('area'), post.areaSqm, post.effectiveAreaSqm, area),
    fact('plotArea', t('plotArea'), post.plotAreaSqm, post.effectivePlotAreaSqm, area),
    fact('bedrooms', t('bedrooms'), post.bedrooms, post.effectiveBedrooms, count),
    fact('bathrooms', t('bathrooms'), post.bathrooms, post.effectiveBathrooms, count),
    fact('rooms', t('rooms'), post.rooms, post.effectiveRooms, count),
    fact('documentType', t('documentType'), post.documentType, post.effectiveDocumentType, (value) => String(value ?? ''), true),
  ];
  if (property?.furnishedState) facts.push({ key: 'furnished', label: t('furnished'), value: t(`furnishedOptions.${property.furnishedState}`), sourceText: editor('fromProperty') });
  if (isSet(property?.parkingSpaces)) facts.push({ key: 'parking', label: t('parking'), value: count(property?.parkingSpaces), sourceText: editor('fromProperty') });

  const titles: PostLine[] = [
    { label: t('titleEn'), text: post.titleEn },
    { label: t('titleFr'), text: post.titleFr },
  ].filter((line) => line.text);
  const descriptions: PostLine[] = [
    { label: t('descriptionEn'), text: post.descriptionEn },
    { label: t('descriptionFr'), text: post.descriptionFr },
  ].filter((line) => line.text);
  const amenities: PostAmenity[] = post.amenities.map((code) => ({ code, name: amenityNames[code] ?? code, icon: amenityIcons[code] ?? '' }));
  const rules: PostLine[] = [
    { label: t('houseRulesEn'), text: post.houseRulesEn },
    { label: t('houseRulesFr'), text: post.houseRulesFr },
    { label: t('petsPolicy'), text: post.petsPolicy ? t(`petsOptions.${post.petsPolicy}`) : '' },
    { label: t('smokingPolicy'), text: post.smokingPolicy ? t(`smokingOptions.${post.smokingPolicy}`) : '' },
  ].filter((line) => line.text);
  const place: PostLine[] = [
    { label: t('city'), text: post.city },
    { label: t('neighborhood'), text: post.neighborhood },
    { label: t('addressLine'), text: post.addressLine },
  ].filter((line) => line.text);

  return {
    kind: labels.kind(post.offerKind),
    price: labels.price(post),
    titles,
    descriptions,
    facts,
    place,
    amenities,
    rules,
    labels: {
      details: t('details'),
      location: t('location'),
      amenities: t('amenities'),
      descriptions: t('previewDescription'),
      price: t('price'),
    },
  };
};

export type PostContentView = ReturnType<typeof usePostContent>;
