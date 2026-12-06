import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { getSection } from '@/services/detail/detail.api';
import type { DetailRow } from '@/types/detail/detail';

const PAGE_SIZE = 10;

export const useDetailSection = (base: string, section: string, failure: (code: string | null) => string) => {
  const { client } = useSession();
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<DetailRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPage(1);
  }, [base, section]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getSection(client, base, section, page, PAGE_SIZE);
      if (!result.data) {
        setError(failure(result.error));
        setRows([]);
        setTotal(0);
        return;
      }
      setRows(result.data.items);
      setTotal(result.data.total);
    } catch {
      setError(failure(null));
    } finally {
      setLoading(false);
    }
  }, [client, base, section, page]);

  useEffect(() => {
    void load();
  }, [load]);

  return { page, setPage, pageSize: PAGE_SIZE, rows, total, loading, error };
};
