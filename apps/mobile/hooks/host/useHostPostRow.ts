import { useTranslation } from '@mungini/i18n';
import { useHostLabels } from '@/hooks/host/useHostLabels';
import type { HostPost } from '@/types/host/posts';

const tones: Record<string, 'primary' | 'destructive' | 'muted' | 'default'> = {
  LIVE: 'primary',
  REJECTED: 'destructive',
  CHANGES_REQUESTED: 'destructive',
  EXPIRED: 'muted',
  PAUSED: 'muted',
  DRAFT: 'muted',
  PENDING: 'default',
};

export const useHostPostRow = (post: HostPost) => {
  const labels = useHostLabels();
  const { t } = useTranslation('mobileHost');

  return {
    title: labels.title(post) || t('posts.untitled'),
    status: labels.status(post.status),
    tone: tones[post.status] ?? 'default',
    price: labels.price(post.price),
    kind: labels.kind(post.listingType),
    category: post.categoryPath ?? '',
    cover: post.coverPhotoUrl ?? null,
    photos: post.photoCount,
  };
};
