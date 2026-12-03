import { useTranslation } from '@mungini/i18n';
import { useHostLabels } from '@/hooks/host/useHostLabels';
import { usePostFacts } from '@/hooks/host/post/usePostFacts';
import type { HostPost } from '@/types/host/posts';

export const usePostDetails = (post: HostPost) => {
  const labels = useHostLabels();
  const { t } = useTranslation('mobileHost');
  const { facts, lists, categoryName, photoRules } = usePostFacts(post);
  const t2 = labels.translate;
  const fr = labels.language.startsWith('fr');
  const region = fr ? post.regionNameFr || post.regionNameEn : post.regionNameEn || post.regionNameFr;
  const entries = (field: 'title' | 'description', label: string) => post.translations.filter((item) => item[field]).map((item) => ({ key: `${field}-${item.locale}`, label: `${label} (${item.locale.toUpperCase()})`, text: item[field] }));
  const place = [
    { key: 'city', label: t2('city'), text: post.city },
    { key: 'region', label: t2('neighborhood'), text: region ?? '' },
  ].filter((line) => line.text);

  return {
    price: labels.price(post.price),
    kind: labels.kind(post.listingType),
    category: categoryName,
    titles: entries('title', t2('titleLabel')),
    descriptions: entries('description', t2('descriptionLabel')),
    facts,
    lists,
    place,
    photoRules,
    propertyName: (fr ? post.propertyNameFr || post.propertyNameEn : post.propertyNameEn || post.propertyNameFr) || t('detail.noProperty'),
    labels: { details: t2('details'), category: t2('category'), location: t2('location'), price: t2('price'), photos: t('detail.photos'), amenities: t('detail.amenities') },
  };
};

export type PostDetailsView = ReturnType<typeof usePostDetails>;
