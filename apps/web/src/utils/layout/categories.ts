import type { CategoryNode } from '@/services/guest/listings.server';
import type { CategoryItem } from '@/types/layout/header';

const flatten = (node: CategoryNode, level: number, parent: string | null): CategoryItem[] => [
  { code: node.path, name: level === 1 ? node.name : (node.shortName ?? node.name), icon: node.icon ?? '', level, parent, count: node.listingCount, imageUrl: node.imageUrl ?? null },
  ...node.children.flatMap((child) => flatten(child, level + 1, node.path)),
];

export const buildCategories = (tree: CategoryNode[] | null): CategoryItem[] => (tree ?? []).flatMap((root) => flatten(root, 1, null));

export const categorySlug = (code: string) => code.replace(/\//g, '--');

export const categoryHref = (segment: string, item: CategoryItem) => `/${segment}/${categorySlug(item.code)}`;

export const findCategory = (categories: CategoryItem[], slug: string) => categories.find((item) => categorySlug(item.code) === slug) ?? null;

export const rootCategories = (categories: CategoryItem[]) => categories.filter((item) => item.level === 1);

export const categoryTrail = (categories: CategoryItem[], current: CategoryItem): CategoryItem[] => {
  const trail: CategoryItem[] = [];
  let cursor: CategoryItem | undefined = current;
  while (cursor) {
    trail.unshift(cursor);
    const parent: string | null = cursor.parent;
    cursor = parent ? categories.find((item) => item.code === parent) : undefined;
  }
  return trail;
};

export const childCategories = (categories: CategoryItem[], current: CategoryItem): CategoryItem[] =>
  categories.filter((item) => item.parent === current.code && item.count > 0);

export type CategoryBranch = { item: CategoryItem; children: CategoryBranch[] };

export const categoryBranches = (categories: CategoryItem[], parent: string | null): CategoryBranch[] =>
  categories.filter((item) => item.parent === parent).map((item) => ({ item, children: categoryBranches(categories, item.code) }));
