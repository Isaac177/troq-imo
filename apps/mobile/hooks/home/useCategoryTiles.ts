import { useMemo } from 'react';
import type { HomeCategory } from '@/types/home/home';
import { chunkPairs } from '@/utils/home/cards';

export const useCategoryTiles = (items: HomeCategory[]) => ({
  columns: useMemo(() => chunkPairs(items), [items]),
});
