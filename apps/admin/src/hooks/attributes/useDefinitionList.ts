import { useEffect, useRef, useState } from 'react';
import { useSession } from '@mungini/session';
import { useDebouncedValue } from '@mungini/ui-web';
import { listDefinitions } from '@/services/attributes/definitions.api';
import type { AttributeDefinition, DefinitionFilters } from '@/types/attributes/definitions';

const PAGE_SIZE = 10;

const readFilters = (): DefinitionFilters => {
  const params = new URLSearchParams(window.location.search);
  const status = params.get('status');
  const page = Number(params.get('page'));
  return {
    search: params.get('q') ?? '',
    groupKey: params.get('group') ?? '',
    valueType: params.get('type') ?? '',
    status: status === 'ACTIVE' || status === 'RETIRED' ? status : 'all',
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
};

export const useDefinitionList = (locale: string, refreshToken: number) => {
  const { client, city } = useSession();
  const [initial] = useState(readFilters);
  const [groupKey, setGroupKey] = useState(initial.groupKey);
  const [valueType, setValueType] = useState(initial.valueType);
  const [status, setStatus] = useState(initial.status);
  const [page, setPage] = useState(initial.page);
  const [searchInput, setSearchInput] = useState(initial.search);
  const search = useDebouncedValue(searchInput, 250);
  const appliedSearch = useRef(initial.search);
  const [rows, setRows] = useState<AttributeDefinition[]>([]);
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
    const values: Record<string, string> = { group: groupKey, type: valueType, status: status === 'all' ? '' : status, page: page > 1 ? String(page) : '', q: search };
    for (const [key, value] of Object.entries(values)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(window.history.state, '', url);
  }, [groupKey, valueType, status, page, search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void listDefinitions(client, { locale, search, groupKey, valueType, status: status === 'all' ? '' : status, page, pageSize: PAGE_SIZE }).then((result) => {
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
  }, [client, city, locale, search, groupKey, valueType, status, page, refreshToken]);

  useEffect(() => {
    if (!loading && !error && rows.length === 0 && total > 0 && page > 1) setPage((value) => value - 1);
  }, [loading, error, rows.length, total, page]);

  const reset = <Value,>(setter: (value: Value) => void) => (value: Value) => {
    setter(value);
    setPage(1);
  };

  return {
    search: searchInput,
    setSearch: setSearchInput,
    groupKey,
    changeGroup: reset(setGroupKey),
    valueType,
    changeType: reset(setValueType),
    status,
    changeStatus: reset(setStatus),
    page,
    setPage,
    pageSize: PAGE_SIZE,
    rows,
    total,
    loading,
    error,
  };
};
