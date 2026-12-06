import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { useDebouncedValue } from '@mungini/ui-web';
import { listTrash } from '@/services/trash/trash.api';
import type { TrashItem } from '@/types/trash/trash';
import type { TrashLabels } from './useTrashLabels';

const PAGE_SIZE = 10;

export const useTrashList = (labels: TrashLabels) => {
  const { client, city, can } = useSession();
  const allowed = can('data.trash');
  const [kind, setKind] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const search = useDebouncedValue(searchInput, 250);
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [rows, setRows] = useState<TrashItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPage(1);
  }, [kind, search, city]);

  const load = useCallback(async () => {
    if (!allowed) return;
    setLoading(true);
    setError(null);
    try {
      const result = await listTrash(client, { kind: kind === 'all' ? '' : kind, q: search.trim(), page, pageSize: PAGE_SIZE });
      if (!result.data) {
        setError(labels.error(result.error));
        setRows([]);
        setTotal(0);
        return;
      }
      setRows(result.data.items);
      setTotal(result.data.total);
    } catch {
      setError(labels.error(null));
    } finally {
      setLoading(false);
    }
  }, [client, city, allowed, kind, search, page, reload]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!loading && !error && rows.length === 0 && total > 0 && page > 1) setPage((value) => value - 1);
  }, [loading, error, rows.length, total, page]);

  return {
    allowed, kind, setKind, search: searchInput, setSearch: setSearchInput, page, setPage, pageSize: PAGE_SIZE,
    rows, total, loading, error, refresh: () => setReload((value) => value + 1),
  };
};
