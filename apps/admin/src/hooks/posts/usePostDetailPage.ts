import { useParams } from 'react-router-dom';
import { formatDateTime } from '@mungini/utils';
import { useCityTimezone } from '@/hooks/posts/useCityTimezone';
import { usePostReview } from '@/hooks/posts/usePostReview';

export const usePostDetailPage = () => {
  const { postId = '' } = useParams();
  const review = usePostReview({ offerId: postId });
  const timezone = useCityTimezone();
  const t = review.labels.t;
  const post = review.post;
  const date = (value: string | null | undefined) => (value ? formatDateTime(value, timezone) : t('none'));
  const lifecycle = post ? [
    [t('createdAt'), date(post.createdAt)],
    [t('updated'), date(post.updatedAt)],
    [t('publishedAt'), date(post.publishedAt)],
    [t('pausedAt'), date(post.pausedAt)],
    [t('expiresAt'), date(post.expiresAt)],
    [t('removedAt'), date(post.removedAt)],
    [t('revisionPendingSince'), post.pendingRevisionId ? date(post.pendingRevisionCreatedAt) : ''],
  ].filter(([, value]) => value) : [];
  return {
    review,
    t,
    lifecycle,
    title: post ? review.labels.title(post) || review.labels.propertyName(post) : '',
    propertyHref: post?.propertyId ? `/properties/${encodeURIComponent(post.propertyId)}` : '',
    ownersHref: '/owners',
    reportsHref: '/post-reports',
    moderationReason: post?.moderationReasonCode ? review.labels.reason(post.moderationReasonCode) : '',
    conflictHref: post?.conflictingOfferId ? `/posts/${encodeURIComponent(post.conflictingOfferId)}` : '',
  };
};

export type PostDetailPageView = ReturnType<typeof usePostDetailPage>;
