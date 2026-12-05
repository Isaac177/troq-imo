import { useMemo } from 'react';
import type { CategoryItem } from '@/types/layout/header';
import { iconByName } from '@/utils/icons/iconByName';
import { categoryHref } from '@/utils/layout/categories';
import { splitTileRows, tileWeight } from '@/utils/layout/tileRows';
import { segmentFromCity } from '@/utils/posts/city';

const FILL_MIN_ITEMS = 4;

export const useCategoryTiles = (items: CategoryItem[], city: string) =>
  useMemo(() => {
    const segment = segmentFromCity(city);
    const tiles = items.map((item) => ({ item, href: categoryHref(segment, item), Icon: iconByName(item.icon), weight: tileWeight(item.name) }));
    const fill = tiles.length >= FILL_MIN_ITEMS;
    return { rows: fill ? splitTileRows(tiles) : [tiles], fill };
  }, [items, city]);
