import type { Post } from '@/types/posts/posts';

export const postDraftProgress = (post: Post): number => {
  const checks = [
    Boolean(post.titleEn.trim()),
    Boolean(post.titleFr.trim()),
    Boolean(post.descriptionEn.trim()),
    Boolean(post.descriptionFr.trim()),
    post.priceOnRequest || Number(post.price ?? 0) > 0,
    post.photoCount > 0,
    Boolean(post.neighborhood.trim()),
    Boolean(post.propertyType),
    post.effectiveAreaSqm != null || post.effectivePlotAreaSqm != null,
  ];
  return Math.round((checks.filter(Boolean).length * 100) / checks.length);
};
