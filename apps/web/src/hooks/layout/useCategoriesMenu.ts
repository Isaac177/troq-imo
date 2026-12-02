import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useTranslation } from '@mungini/i18n';
import type { CategoryItem } from '@/types/layout/header';
import { categoryBranches, categoryHref } from '@/utils/layout/categories';
import { segmentFromCity } from '@/utils/posts/city';

const CLOSE_DELAY = 160;

export const useCategoriesMenu = (categories: CategoryItem[], city: string) => {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guestShell') as unknown as (key: string) => string;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const segment = segmentFromCity(city);

  const cancel = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);

  const show = useCallback(() => {
    cancel();
    setOpen(true);
  }, [cancel]);

  const hide = useCallback(() => {
    cancel();
    timer.current = setTimeout(() => setOpen(false), CLOSE_DELAY);
  }, [cancel]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => cancel, [cancel]);

  return {
    open,
    show,
    hide,
    toggle: () => setOpen((value) => !value),
    close: () => setOpen(false),
    columns: categoryBranches(categories, null).filter((branch) => branch.children.length > 0),
    href: (item: CategoryItem) => categoryHref(segment, item),
    label: t('allCategories'),
  };
};
