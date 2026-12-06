import { useContext } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { FilterNavigationContext } from '@/hooks/filters/FilterNavigationContext';
import { KEPT_ON_CLEAR } from '@/utils/filters/params';

export const useFilterParams = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { pending, start, query, setQuery } = useContext(FilterNavigationContext);

  const read = (key: string) => new URLSearchParams(query).get(key) ?? '';
  const list = (key: string) => read(key).split(',').filter(Boolean);

  const commit = (mutate: (params: URLSearchParams) => void) => {
    const next = new URLSearchParams(query);
    mutate(next);
    next.delete('page');
    const text = next.toString().replace(/%2C/gi, ',');
    setQuery(text);
    start(() => router.push(text ? `${pathname}?${text}` : pathname, { scroll: false }));
  };

  const setValue = (key: string, value: string | null) => commit((params) => (value ? params.set(key, value) : params.delete(key)));

  const toggleValue = (key: string, value: string) =>
    commit((params) => {
      const current = (params.get(key) ?? '').split(',').filter(Boolean);
      const next = current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
      if (next.length > 0) params.set(key, next.join(','));
      else params.delete(key);
    });

  const setCurrency = (currency: string) =>
    commit((params) => {
      if (currency && currency !== 'CDF') params.set('currency', currency);
      else params.delete('currency');
      params.delete('price_min');
      params.delete('price_max');
    });

  const setRange = (minKey: string, maxKey: string, min: string, max: string) =>
    commit((params) => {
      if (min) params.set(minKey, min);
      else params.delete(minKey);
      if (max) params.set(maxKey, max);
      else params.delete(maxKey);
    });

  const clearAll = () =>
    commit((params) => {
      for (const key of [...params.keys()]) if (!KEPT_ON_CLEAR.includes(key)) params.delete(key);
    });

  const activeCount = [...new URLSearchParams(query).keys()].filter((key) => !KEPT_ON_CLEAR.includes(key) && key !== 'page').length;

  return { pending, read, list, setValue, toggleValue, setCurrency, setRange, clearAll, activeCount };
};
