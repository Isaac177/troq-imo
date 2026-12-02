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
  const linked = (item: CategoryItem) => ({ ...item, href: categoryHref(segment, item) });
  const groups = categories
    .filter((item) => item.level === 1)
    .map((root) => ({ key: root.code, title: root.name, items: categories.filter((item) => item.parent === root.code).map(linked) }))
    .filter((entry) => entry.items.length > 0);

  return {
    open,
    setOpen,
    groups,
    label: t('allCategories'),
  };
};
