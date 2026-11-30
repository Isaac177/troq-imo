import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PhotoItem } from '@/utils/media/photoQueue';

export const useImageSelection = (items: PhotoItem[]) => {
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    setSelected((current) => current.filter((key) => items.some((item) => item.key === key)));
  }, [items]);

  const toggle = useCallback((key: string) => {
    setSelected((current) => (current.includes(key) ? current.filter((value) => value !== key) : [...current, key]));
  }, []);

  const selectAll = useCallback(() => setSelected(items.map((item) => item.key)), [items]);
  const clear = useCallback(() => setSelected([]), []);
  const allSelected = useMemo(() => items.length > 0 && selected.length === items.length, [items.length, selected.length]);

  return { selected, toggle, selectAll, clear, allSelected };
};
