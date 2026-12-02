import { useEffect, useRef, useState } from 'react';
import { useSession } from '@mungini/session';
import { useDebouncedValue } from '@mungini/ui-web';
import { listCities } from '@/services/cities/cities.api';
import type { City } from '@/types/cities/cities';

const PAGE_SIZE = 10;

const readParams = () => {
  const params = new URLSearchParams(window.location.search);
  const page = Number(params.get('page'));
  const active = params.get('active');
  return {
    search: params.get('q') ?? '',
    active: active === 'true' || active === 'false' ? active : '',
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
};

export const useCityList = (refreshToken: number) => {
  const { client } = useSession();
  const [initial] = useState(readParams);
  const [active, setActive] = useState(initial.active);
  const [page, setPage] = useState(initial.page);
  const [searchInput, setSearchInput] = useState(initial.search);
  const search = useDebouncedValue(searchInput, 250);
  const appliedSearch = useRef(initial.search);
  const [rows, setRows] = useState<City[]>([]);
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
    const values: Record<string, string> = { active, page: page > 1 ? String(page) : '', q: search };
    for (const [key, value] of Object.entries(values)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(window.history.state, '', url);
  }, [active, page, search]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    void listCities(client, { active, search, page, pageSize: PAGE_SIZE }).then((result) => {
      if (!alive) return;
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
      if (!alive) return;
      setLoading(false);
      setError('INTERNAL_ERROR');
    });
    return () => {
      alive = false;
    };
  }, [client, active, search, page, refreshToken]);

  useEffect(() => {
    if (!loading && !error && rows.length === 0 && total > 0 && page > 1) setPage((value) => value - 1);
  }, [loading, error, rows.length, total, page]);

  const changeActive = (value: string) => {
    setActive(value);
    setPage(1);
  };

  return { search: searchInput, setSearch: setSearchInput, active, changeActive, page, setPage, pageSize: PAGE_SIZE, rows, total, loading, error };
};
