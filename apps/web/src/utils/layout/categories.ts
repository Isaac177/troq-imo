import type { CategoryNode } from '@/services/guest/listings.server';
import type { CategoryItem } from '@/types/layout/header';

export const buildCategories = (tree: CategoryNode[] | null): CategoryItem[] =>
  (tree ?? []).flatMap((root) => [
    { code: root.path, name: root.name, icon: root.icon, level: 1 as const, parent: null },
    ...root.children.map((child) => ({ code: child.path, name: child.shortName ?? child.name, icon: child.icon, level: 2 as const, parent: root.path })),
  ]);

export const categorySlug = (code: string) => code.replace(/\//g, '--');

export const categoryHref = (segment: string, item: CategoryItem) => `/${segment}/${categorySlug(item.code)}`;

export const findCategory = (categories: CategoryItem[], slug: string) => categories.find((item) => categorySlug(item.code) === slug) ?? null;

export const rootCategories = (categories: CategoryItem[]) => categories.filter((item) => item.level === 1);
