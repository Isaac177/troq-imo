import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { listCities, listTextPages } from '@/services/textPages/textPages.api';
import type { TextPageView } from '@/types/textPages/textPages';
import type { TextPageTranslate } from '@/hooks/textPages/useTextPageCopy';

const PAGE_SIZE = 10;
const DENIED_ERRORS = ['PERMISSION_MISSING', 'FORBIDDEN'];

export const useTextPageList = (message: (code: string | null) => string, translate: TextPageTranslate) => {
  const { client, city } = useSession();
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<TextPageView[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [timezone, setTimezone] = useState('UTC');
  const [refreshToken, setRefreshToken] = useState(0);

  useEffect(() => {
    let active = true;
    void listCities(client).then(({ data }) => {
      const match = data?.data.find((item) => item.code === city);
      if (active && match) setTimezone(match.timezone);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, city]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setForbidden(false);
    void listTextPages(client, page, PAGE_SIZE).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error || !result.data) {
        const denied = result.error !== null && DENIED_ERRORS.includes(result.error);
        setForbidden(denied);
        setError(denied ? null : message(result.error));
        setRows([]);
        setTotal(0);
        return;
      }
      setRows(result.data.items);
      setTotal(result.data.total);
    }).catch(() => {
      if (!active) return;
      setLoading(false);
      setError(message(null));
      setRows([]);
      setTotal(0);
    });
    return () => {
      active = false;
    };
  }, [client, city, page, refreshToken, translate]);

  return { rows, page, setPage, pageSize: PAGE_SIZE, total, loading, error, forbidden, timezone, refresh: () => setRefreshToken((value) => value + 1) };
};
