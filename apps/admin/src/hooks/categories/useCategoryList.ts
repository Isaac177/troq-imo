import { useEffect, useRef, useState } from 'react';
import { useSession } from '@mungini/session';
import { useDebouncedValue } from '@mungini/ui-web';
import { listCategories } from '@/services/categories/categories.api';
import type { AdminCategory } from '@/types/categories/categories';

const TREE_PAGE_SIZE = 50;
const FLAT_PAGE_SIZE = 10;

const readFilters = () => {
  const params = new URLSearchParams(window.location.search);
  const status = params.get('status');
  const page = Number(params.get('page'));
  return {
    search: params.get('q') ?? '',
    status: status === 'ACTIVE' || status === 'HIDDEN' || status === 'RETIRED' ? status : 'all',
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
};

export const useCategoryList = (locale: string, refreshToken: number) => {
  const { client, city } = useSession();
  const [initial] = useState(readFilters);
  const [status, setStatus] = useState(initial.status);
  const [page, setPage] = useState(initial.page);
  const [searchInput, setSearchInput] = useState(initial.search);
  const search = useDebouncedValue(searchInput, 250);
  const appliedSearch = useRef(initial.search);
  const [rows, setRows] = useState<AdminCategory[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const flat = search.trim() !== '' || status !== 'all';
  const pageSize = flat ? FLAT_PAGE_SIZE : TREE_PAGE_SIZE;

  useEffect(() => {
    if (search === appliedSearch.current) return;
    appliedSearch.current = search;
    setPage(1);
  }, [search]);

  useEffect(() => {
    const url = new URL(window.location.href);
    const values: Record<string, string> = { status: status === 'all' ? '' : status, page: page > 1 ? String(page) : '', q: search };
    for (const [key, value] of Object.entries(values)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    url.searchParams.delete('parent');
    window.history.replaceState(window.history.state, '', url);
  }, [status, page, search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void listCategories(client, { locale, parentId: '', flat, search, status: status === 'all' ? '' : status, page, pageSize }).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error || !result.data) {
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
      setRows([]);
      setTotal(0);
    });
    return () => {
      active = false;
    };
  }, [client, city, locale, flat, search, status, page, pageSize, refreshToken]);

  useEffect(() => {
    if (loading || error || rows.length > 0 || total === 0 || page <= 1) return;
    setPage((value) => value - 1);
  }, [loading, error, rows.length, total, page]);

  const changeStatus = (value: string) => {
    setStatus(value);
    setPage(1);
  };

  return {
    flat,
    status,
    changeStatus,
    page,
    setPage,
    pageSize,
    search: searchInput,
    setSearch: setSearchInput,
    rows,
    total,
    loading,
    error,
  };
};
