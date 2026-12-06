import { useTranslation } from '@mungini/i18n';

export const useFilterLabels = () => {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guestFilters') as unknown as (key: string, options?: Record<string, string | number>) => string;

  return {
    title: t('title'),
    clearAll: t('clearAll'),
    show: t('show'),
    min: t('min'),
    max: t('max'),
    remove: t('remove'),
    sort: t('sort'),
    currency: t('currency'),
    noResults: t('noResults'),
    results: (count: number, total: string) => t('results', { count, total }),
    sortOptions: [
      { value: 'relevance', label: t('sortRelevance') },
      { value: 'newest', label: t('sortNewest') },
      { value: 'price_asc', label: t('sortPriceAsc') },
      { value: 'price_desc', label: t('sortPriceDesc') },
    ],
  };
};
