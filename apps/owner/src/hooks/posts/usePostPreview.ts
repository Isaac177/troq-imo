import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { formatCdf } from '@mungini/utils';
import { listPostPhotos } from '@/services/posts/posts.api';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import type { Post, PostPhoto } from '@/types/posts/posts';

export const usePostPreview = (post: Post | null) => {
  const labels = usePostLabels();
  const t = labels.translate;
  const { client } = useSession();
  const [photos, setPhotos] = useState<PostPhoto[]>([]);
  const [loading, setLoading] = useState(false);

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
    { key: 'area', label: t('area'), value: post.areaSqm },
    { key: 'plotArea', label: t('plotArea'), value: post.plotAreaSqm },
    { key: 'bedrooms', label: t('bedrooms'), value: post.bedrooms },
    { key: 'bathrooms', label: t('bathrooms'), value: post.bathrooms },
    { key: 'rooms', label: t('rooms'), value: post.rooms },
    { key: 'documentType', label: t('documentType'), value: post.documentType },
  ].filter((fact) => fact.value !== null && fact.value !== undefined && fact.value !== '') : [];

  return {
    loading,
    photos: photos.filter((photo) => photo.url),
    facts,
    title: post ? labels.title(post) || labels.propertyName(post) : '',
    description: post ? (fr ? post.descriptionFr || post.descriptionEn : post.descriptionEn || post.descriptionFr) : '',
    price: post ? `${formatCdf(post.price, labels.language, 0)}${post.pricePeriod === 'MONTH' ? ` ${t('perMonth')}` : ''}` : '',
    kind: post ? labels.kind(post.offerKind) : '',
    place: post ? [labels.propertyName(post), post.neighborhood].filter(Boolean).join(' - ') : '',
    altFor: (photo: PostPhoto) => (fr ? photo.altFr || photo.altEn : photo.altEn || photo.altFr) || photo.fileName,
    labels: { title: t('previewTitle'), noPhotos: t('noPhotos'), facts: t('previewFacts'), description: t('previewDescription') },
  };
};
