import { useEffect, useRef, useState } from 'react';
import { useSession } from '@mungini/session';
import { useDebouncedValue } from '@mungini/ui-web';
import { listGroups } from '@/services/attributeGroups/groups.api';
import type { AttributeGroup } from '@/types/attributeGroups/groups';

const PAGE_SIZE = 10;

const readParams = () => {
  const params = new URLSearchParams(window.location.search);
  const page = Number(params.get('page'));
  return { search: params.get('q') ?? '', page: Number.isInteger(page) && page > 0 ? page : 1 };
};

export const useGroupList = (locale: string, refreshToken: number) => {
  const { client, city } = useSession();
  const [initial] = useState(readParams);
  const [page, setPage] = useState(initial.page);
  const [searchInput, setSearchInput] = useState(initial.search);
  const search = useDebouncedValue(searchInput, 250);
  const appliedSearch = useRef(initial.search);
  const [rows, setRows] = useState<AttributeGroup[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (search === appliedSearch.current) return;
    appliedSearch.current = search;
    setPage(1);
  }, [search]);

  useEffect(() => {
    const url = new URL(window.location.href);
    const values: Record<string, string> = { page: page > 1 ? String(page) : '', q: search };
    for (const [key, value] of Object.entries(values)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(window.history.state, '', url);
  }, [page, search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void listGroups(client, { locale, search, page, pageSize: PAGE_SIZE }).then((result) => {
      if (!active) return;
      setLoading(false);
      if (!result.data) {
        setError(result.error ?? 'INTERNAL_ERROR');
        setRows([]);
        setTotal(0);
        return;
      }
      setRows(result.data.items);
      setTotal(result.data.total);
    }).catch(() => {
      if (!active) return;
      setLoading(false);
      setError('INTERNAL_ERROR');
    });
    return () => {
      active = false;
    };
  }, [client, city, locale, search, page, refreshToken]);

  useEffect(() => {
    if (!loading && !error && rows.length === 0 && total > 0 && page > 1) setPage((value) => value - 1);
  }, [loading, error, rows.length, total, page]);

  return { search: searchInput, setSearch: setSearchInput, page, setPage, pageSize: PAGE_SIZE, rows, total, loading, error };
};
