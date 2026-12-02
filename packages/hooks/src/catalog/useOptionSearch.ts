import { useCallback, useEffect, useRef, useState } from 'react';
import type { OptionItem } from '@mungini/types';
import type { FetchOptions } from './types';

type Options = {
  fetchOptions: FetchOptions;
  optionSet: string | null;
  parentCode?: string | null;
  pageSize?: number;
  debounceMs?: number;
  enabled?: boolean;
};

export const useOptionSearch = ({ fetchOptions, optionSet, parentCode = null, pageSize = 30, debounceMs = 250, enabled = true }: Options) => {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [options, setOptions] = useState<OptionItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const latest = useRef(fetchOptions);
  latest.current = fetchOptions;
  const active = enabled && optionSet !== null && optionSet !== '';

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search), debounceMs);
    return () => clearTimeout(timer);
  }, [search, debounceMs]);

  useEffect(() => {
    setPage(1);
    setOptions([]);
  }, [optionSet, parentCode, query]);

  useEffect(() => {
    if (!active || optionSet === null) return;
    let cancelled = false;
    setLoading(true);
    setError(false);
    latest.current({ optionSet, parentCode, q: query, page, pageSize })
      .then((result) => {
        if (cancelled) return;
        setTotal(result.total);
        setOptions((current) => (page === 1 ? result.items : [...current, ...result.items]));
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [active, optionSet, parentCode, query, page, pageSize]);

  const loadMore = useCallback(() => setPage((value) => value + 1), []);
  return { options, search, setSearch, loading, error, total, hasMore: options.length < total, loadMore };
};
