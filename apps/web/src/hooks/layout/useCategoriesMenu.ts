import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import type { CategoryItem } from '@/types/layout/header';
import { categoryHref } from '@/utils/layout/categories';
import { segmentFromCity } from '@/utils/posts/city';

export const useCategoriesMenu = (categories: CategoryItem[], city: string) => {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guestShell') as unknown as (key: string) => string;
  const [open, setOpen] = useState(false);
  const segment = segmentFromCity(city);
  const group = (param: CategoryItem['param']) => categories.filter((item) => item.param === param).map((item) => ({ ...item, href: categoryHref(segment, item) }));

  return {
    open,
    setOpen,
    groups: [
      { key: 'offerKind', title: t('offerKinds'), items: group('offerKind') },
      { key: 'propertyType', title: t('propertyTypes'), items: group('propertyType') },
    ].filter((entry) => entry.items.length > 0),
    label: t('allCategories'),
  };
};
