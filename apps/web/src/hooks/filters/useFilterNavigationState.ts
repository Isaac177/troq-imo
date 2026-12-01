import { useEffect, useMemo, useState, useTransition } from 'react';
import { useSearchParams } from 'next/navigation';
import type { FilterNavigation } from '@/hooks/filters/FilterNavigationContext';

export const useFilterNavigationState = (): FilterNavigation => {
  const actual = useSearchParams().toString();
  const [pending, start] = useTransition();
  const [query, setQuery] = useState(actual);

  useEffect(() => {
    if (!pending) setQuery(actual);
  }, [actual, pending]);

  return useMemo(() => ({ pending, start, query, setQuery }), [pending, start, query]);
};
