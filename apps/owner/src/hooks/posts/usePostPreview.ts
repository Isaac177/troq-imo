import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { listPostPhotos } from '@/services/posts/posts.api';
import { usePostFacts } from '@/hooks/posts/usePostFacts';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import type { Post, PostPhoto } from '@/types/posts/posts';

export const usePostPreview = (post: Post | null) => {
  const labels = usePostLabels();
  const t = labels.translate;
  const { client } = useSession();
  const [photos, setPhotos] = useState<PostPhoto[]>([]);
  const [loading, setLoading] = useState(false);
  const { facts } = usePostFacts(post);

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
  const region = post ? (fr ? post.regionNameFr || post.regionNameEn : post.regionNameEn || post.regionNameFr) : '';

  return {
    loading,
    photos: photos.filter((photo) => photo.url),
    facts,
    title: post ? labels.title(post) : '',
    description: post?.description ?? '',
    price: post ? labels.price(post.price) : '',
    kind: post ? labels.kind(post.listingType) : '',
    place: [post?.city, region].filter(Boolean).join(' - '),
    altFor: (photo: PostPhoto) => (fr ? photo.altFr || photo.altEn : photo.altEn || photo.altFr) || photo.fileName,
    labels: { title: t('previewTitle'), noPhotos: t('noPhotos'), facts: t('previewFacts'), description: t('previewDescription') },
  };
};
