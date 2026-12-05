import type { CategoryChoice, CategoryNode } from '@/types/home/home';

export const findCategory = (tree: CategoryNode[], path: string): CategoryNode | null => {
  for (const node of tree) {
    if (node.path === path) return node;
    const inner = findCategory(node.children, path);
    if (inner) return inner;
  }
  return null;
};

export const toCategoryChoices = (node: CategoryNode): CategoryChoice[] =>
  node.children.map((child) => ({
    code: child.path,
    name: child.shortName ?? child.name,
    icon: child.icon,
    imageUrl: child.imageUrl ?? null,
    count: child.listingCount,
  }));
