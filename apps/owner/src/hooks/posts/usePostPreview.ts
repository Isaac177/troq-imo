import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { listPostPhotos } from '@/services/posts/posts.api';
import { getProperty } from '@/services/properties/propertyDetail.api';
import { listAmenities, type PropertyView } from '@/services/properties/properties.api';
type PropertyExtras = PropertyView & { furnishedState?: string | null; parkingSpaces?: number | null; availableFrom?: string | null; depositMonths?: number | null; minimumLeaseMonths?: number | null };
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import type { Post, PostPhoto } from '@/types/posts/posts';

export const usePostPreview = (post: Post | null) => {
  const labels = usePostLabels();
  const t = labels.translate;
  const { client } = useSession();
  const [photos, setPhotos] = useState<PostPhoto[]>([]);
  const [loading, setLoading] = useState(false);
  const [property, setProperty] = useState<PropertyExtras | null>(null);
  const [amenityNames, setAmenityNames] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!post) return;
    let active = true;
    setLoading(true);
    void getProperty(client, post.propertyId).then((result) => { if (active) setProperty(result.data); }).catch(() => undefined);
    void listAmenities(client, labels.language).then((result) => { if (active) setAmenityNames(Object.fromEntries((result.data ?? []).map((item) => [item.code, item.name]))); }).catch(() => undefined);
    void listPostPhotos(client, post.ownerId, post.id).then((result) => {
      if (active) setPhotos(result.data ?? []);
    }).catch(() => undefined).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [client, post?.id, post?.version]);

  const fr = labels.language.startsWith('fr');
  const facts = post ? [
    { key: 'area', label: t('area'), value: post.areaSqm ?? property?.areaSqm },
    { key: 'plotArea', label: t('plotArea'), value: post.plotAreaSqm },
    { key: 'bedrooms', label: t('bedrooms'), value: post.bedrooms },
    { key: 'bathrooms', label: t('bathrooms'), value: post.bathrooms },
    { key: 'rooms', label: t('rooms'), value: post.rooms },
    { key: 'documentType', label: t('documentType'), value: post.documentType },
    { key: 'furnished', label: t('furnished'), value: property?.furnishedState ? t(`furnishedOptions.${property.furnishedState}`) : null },
    { key: 'parking', label: t('parking'), value: property?.parkingSpaces },
    { key: 'availableFrom', label: t('availableFrom'), value: property?.availableFrom ? property.availableFrom.split('-').reverse().join('/') : null },
    { key: 'depositMonths', label: t('depositMonths'), value: property?.depositMonths },
    { key: 'minLeaseMonths', label: t('minLeaseMonths'), value: property?.minimumLeaseMonths },
  ].filter((fact) => fact.value !== null && fact.value !== undefined && fact.value !== '') : [];

  return {
    loading,
    photos: photos.filter((photo) => photo.url),
    facts,
    title: post ? labels.title(post) || labels.propertyName(post) : '',
    description: post ? (fr ? post.descriptionFr || post.descriptionEn : post.descriptionEn || post.descriptionFr) : '',
    price: post ? labels.price(post) : '',
    kind: post ? labels.kind(post.offerKind) : '',
    place: post ? [labels.propertyName(post), post.neighborhood].filter(Boolean).join(' - ') : '',
    amenities: Array.isArray(property?.amenities) ? (property.amenities as string[]).map((code) => amenityNames[code] ?? code) : [],
    rules: property ? (fr ? property.houseRulesFr || property.houseRulesEn : property.houseRulesEn || property.houseRulesFr) : '',
    pets: property?.petsPolicy ? t(`petsOptions.${property.petsPolicy}`) : '',
    smoking: property?.smokingPolicy ? t(`smokingOptions.${property.smokingPolicy}`) : '',
    altFor: (photo: PostPhoto) => (fr ? photo.altFr || photo.altEn : photo.altEn || photo.altFr) || photo.fileName,
    labels: { title: t('previewTitle'), noPhotos: t('noPhotos'), facts: t('previewFacts'), description: t('previewDescription'), amenities: t('amenities'), rules: t('houseRules'), pets: t('petsPolicy'), smoking: t('smokingPolicy') },
  };
};
