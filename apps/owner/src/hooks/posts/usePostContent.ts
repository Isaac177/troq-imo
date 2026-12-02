import { usePostFacts } from '@/hooks/posts/usePostFacts';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import type { Post } from '@/types/posts/posts';

export type PostLine = { label: string; text: string };

export const usePostContent = (post: Post) => {
  const labels = usePostLabels();
  const t = labels.translate;
  const { facts, lists, categoryName } = usePostFacts(post);
  const lines = (entries: [string, string | null | undefined][]): PostLine[] => entries.filter(([, value]) => value).map(([label, value]) => ({ label, text: String(value) }));
  const fr = labels.language.startsWith('fr');
  const region = fr ? post.regionNameFr || post.regionNameEn : post.regionNameEn || post.regionNameFr;
  const localized = (field: 'title' | 'description') =>
    lines(post.translations.map((item): [string, string] => [`${t(field === 'title' ? 'titleLabel' : 'descriptionLabel')} (${item.locale.toUpperCase()})`, item[field]]));

  return {
    kind: labels.kind(post.listingType),
    price: labels.price(post.price),
    category: categoryName,
    titles: localized('title'),
    descriptions: localized('description'),
    facts,
    lists,
    place: lines([[t('city'), post.city], [t('neighborhood'), region]]),
    labels: { details: t('details'), category: t('category'), location: t('location'), descriptions: t('previewDescription'), price: t('price') },
  };
};

export type PostContentView = ReturnType<typeof usePostContent>;
