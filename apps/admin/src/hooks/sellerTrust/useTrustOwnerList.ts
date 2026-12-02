import { useEffect, useRef, useState } from 'react';
import { useSession } from '@mungini/session';
import { useDebouncedValue } from '@mungini/ui-web';
import { listTrustOwners } from '@/services/sellerTrust/sellerTrust.api';
import { TRUST_FLAGS, TRUST_LEVELS, type TrustOwner } from '@/types/sellerTrust/sellerTrust';

const PAGE_SIZE = 10;

const pick = (value: string | null, allowed: readonly string[]) => (value && allowed.includes(value) ? value : 'all');

const readParams = () => {
  const params = new URLSearchParams(window.location.search);
  const page = Number(params.get('page'));
  return {
    search: params.get('q') ?? '',
    level: pick(params.get('level'), TRUST_LEVELS),
    flag: pick(params.get('flag'), TRUST_FLAGS),
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
};

const blank = (value: string) => (value === 'all' ? '' : value);

export const useTrustOwnerList = (refreshToken: number) => {
  const { client } = useSession();
  const [initial] = useState(readParams);
  const [level, setLevel] = useState(initial.level);
  const [flag, setFlag] = useState(initial.flag);
  const [page, setPage] = useState(initial.page);
  const [searchInput, setSearchInput] = useState(initial.search);
  const search = useDebouncedValue(searchInput, 250);
  const appliedSearch = useRef(initial.search);
  const [rows, setRows] = useState<TrustOwner[]>([]);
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
    const values: Record<string, string> = { level: blank(level), flag: blank(flag), page: page > 1 ? String(page) : '', q: search };
    for (const [key, value] of Object.entries(values)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(window.history.state, '', url);
  }, [level, flag, page, search]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    void listTrustOwners(client, { search, level: blank(level), flag: blank(flag), page, pageSize: PAGE_SIZE }).then((result) => {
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
  }, [client, search, level, flag, page, refreshToken]);

  useEffect(() => {
    if (!loading && !error && rows.length === 0 && total > 0 && page > 1) setPage((value) => value - 1);
  }, [loading, error, rows.length, total, page]);

  const changeLevel = (value: string) => {
    setLevel(value);
    setPage(1);
  };
  const changeFlag = (value: string) => {
    setFlag(value);
    setPage(1);
  };

  return { search: searchInput, setSearch: setSearchInput, level, changeLevel, flag, changeFlag, page, setPage, pageSize: PAGE_SIZE, rows, total, loading, error };
};
