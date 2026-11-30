import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { listPostPhotos } from '@/services/posts/posts.api';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import { usePostPropertyFacts } from '@/hooks/posts/usePostPropertyFacts';
import type { Post, PostPhoto } from '@/types/posts/posts';

export const usePostPreview = (post: Post | null) => {
  const labels = usePostLabels();
  const t = labels.translate;
  const { client } = useSession();
  const [photos, setPhotos] = useState<PostPhoto[]>([]);
  const [loading, setLoading] = useState(false);
  const { property, amenityNames } = usePostPropertyFacts(post?.propertyId, labels.language);

  useEffect(() => {
    if (!post) return;
    let active = true;
    setLoading(true);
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
    { key: 'area', label: t('area'), value: post.effectiveAreaSqm },
    { key: 'plotArea', label: t('plotArea'), value: post.effectivePlotAreaSqm },
    { key: 'bedrooms', label: t('bedrooms'), value: post.effectiveBedrooms },
    { key: 'bathrooms', label: t('bathrooms'), value: post.effectiveBathrooms },
    { key: 'rooms', label: t('rooms'), value: post.effectiveRooms },
    { key: 'documentType', label: t('documentType'), value: post.effectiveDocumentType },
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
    place: post ? [post.propertyId ? labels.propertyName(post) : '', post.neighborhood].filter(Boolean).join(' - ') : '',
    amenities: post ? post.amenities.map((code) => amenityNames[code] ?? code) : [],
    rules: post ? (fr ? post.houseRulesFr || post.houseRulesEn : post.houseRulesEn || post.houseRulesFr) : '',
    pets: post?.petsPolicy ? t(`petsOptions.${post.petsPolicy}`) : '',
    smoking: post?.smokingPolicy ? t(`smokingOptions.${post.smokingPolicy}`) : '',
    altFor: (photo: PostPhoto) => (fr ? photo.altFr || photo.altEn : photo.altEn || photo.altFr) || photo.fileName,
    labels: { title: t('previewTitle'), noPhotos: t('noPhotos'), facts: t('previewFacts'), description: t('previewDescription'), amenities: t('amenities'), rules: t('houseRules'), pets: t('petsPolicy'), smoking: t('smokingPolicy') },
  };
};
