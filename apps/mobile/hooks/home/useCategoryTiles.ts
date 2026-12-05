import { useMemo } from 'react';
import type { HomeCategory } from '@/types/home/home';
import { chunkPairs } from '@/utils/home/cards';
import { columnWidth } from '@/utils/home/tileWidths';

export const useCategoryTiles = (items: HomeCategory[]) => ({
  columns: useMemo(() => chunkPairs(items).map((column) => ({ items: column, width: columnWidth(column.map((item) => item.name)) })), [items]),
});
