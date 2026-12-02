import type { Post } from '@/types/posts/posts';

export const postDraftProgress = (post: Post): number => {
  const checks = [
    Boolean(post.categoryId),
    Boolean(post.listingType),
    Boolean(post.title.trim()),
    Boolean(post.description.trim()),
    Boolean(post.price.model),
    post.photoCount > 0,
    Boolean(post.regionId),
    Object.keys(post.attributes).length > 0,
  ];
  return Math.round((checks.filter(Boolean).length * 100) / checks.length);
};
