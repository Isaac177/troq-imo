import type { CategoryNode } from '@mungini/types';

export const flattenTree = (nodes: CategoryNode[]): CategoryNode[] => nodes.flatMap((node) => [node, ...flattenTree(node.children)]);

export const findNode = (nodes: CategoryNode[], id: string): CategoryNode | null => flattenTree(nodes).find((node) => node.id === id) ?? null;

export const pathTo = (nodes: CategoryNode[], id: string): CategoryNode[] => {
  const byId = new Map(flattenTree(nodes).map((node) => [node.id, node]));
  const path: CategoryNode[] = [];
  let current = byId.get(id) ?? null;
  while (current !== null) {
    path.unshift(current);
    current = current.parentId === null ? null : (byId.get(current.parentId) ?? null);
  }
  return path;
};

export const isLeaf = (node: CategoryNode): boolean => node.children.length === 0;

export const childrenOf = (nodes: CategoryNode[], id: string | null): CategoryNode[] => {
  if (id === null) return nodes;
  return findNode(nodes, id)?.children ?? [];
};
