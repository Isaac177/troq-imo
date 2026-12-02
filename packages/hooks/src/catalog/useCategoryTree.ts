import { useCallback, useMemo } from 'react';
import type { CategoryNode } from '@mungini/types';
import { childrenOf, findNode, flattenTree, pathTo } from '@mungini/utils';
import type { FetchCategoryTree } from './types';
import { useAsyncResource } from './useAsyncResource';

type Options = {
  fetchTree: FetchCategoryTree;
  city: string;
  enabled?: boolean;
};

export const useCategoryTree = ({ fetchTree, city, enabled = true }: Options) => {
  const load = useCallback(() => fetchTree(city), [fetchTree, city]);
  const resource = useAsyncResource<CategoryNode[]>(load, city, enabled && city !== '');
  const tree = useMemo(() => resource.data ?? [], [resource.data]);
  const flat = useMemo(() => flattenTree(tree), [tree]);
  return {
    tree,
    flat,
    loading: resource.loading,
    error: resource.error,
    reload: resource.reload,
    find: useCallback((id: string) => findNode(tree, id), [tree]),
    pathTo: useCallback((id: string) => pathTo(tree, id), [tree]),
    childrenOf: useCallback((id: string | null) => childrenOf(tree, id), [tree]),
  };
};
