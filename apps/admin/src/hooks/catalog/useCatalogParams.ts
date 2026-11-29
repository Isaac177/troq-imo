import { useSearchParams } from 'react-router-dom';
import type { CatalogTab } from '@/types/catalog/catalog';

export const pageNumber = (value: string | null): number => {
  const parsed = Number(value ?? '1');
  return Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 1;
};

export const useCatalogParams = () => {
  const [params, setParams] = useSearchParams();
  const tab: CatalogTab = params.get('tab') === 'templates' ? 'templates' : 'categories';

  const update = (values: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true });
  };

  const setTab = (value: string) => update({ tab: value, status: null, category: null, owner: null, page: null });

  return { params, update, tab, setTab };
};
