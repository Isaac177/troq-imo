import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import type { HomeCategory } from '@/types/home/home';
import { chunkPairs } from '@/utils/home/cards';
import { WIDE_MIN_WIDTH } from '@/utils/home/gridColumns';
import { splitTileRows, tileWeight } from '@/utils/home/tileRows';
import { columnWidth } from '@/utils/home/tileWidths';

const FILL_MIN_ITEMS = 4;

export const useCategoryTiles = (items: HomeCategory[]) => {
  const { width } = useWindowDimensions();
  const wide = width >= WIDE_MIN_WIDTH && items.length >= FILL_MIN_ITEMS;
  return useMemo(
    () => ({
      wide,
      columns: chunkPairs(items).map((column) => ({ items: column, width: columnWidth(column.map((item) => item.name)) })),
      rows: splitTileRows(items.map((item) => ({ item, weight: tileWeight(item.name) }))),
    }),
    [items, wide],
  );
};
