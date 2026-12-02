import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { getTrust, listTrustEvents } from '@/services/sellerTrust/sellerTrust.api';
import type { TrustEvent, TrustSummary } from '@/types/sellerTrust/sellerTrust';

const PAGE_SIZE = 6;

export const useTrustDetail = (ownerId: string | null, refreshToken: number) => {
  const { client } = useSession();
  const [summary, setSummary] = useState<TrustSummary | null>(null);
  const [events, setEvents] = useState<TrustEvent[]>([]);
  const [total, setTotal] = useState(0);
  const [kind, setKind] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setKind('all');
    setPage(1);
    setSummary(null);
    setEvents([]);
  }, [ownerId]);

  useEffect(() => {
    if (!ownerId) return undefined;
    let alive = true;
    setLoading(true);
    setError(null);
    void Promise.all([getTrust(client, ownerId), listTrustEvents(client, ownerId, kind === 'all' ? '' : kind, page, PAGE_SIZE)]).then(([trust, list]) => {
      if (!alive) return;
      setLoading(false);
      if (!trust.data || !list.data) {
        setError(trust.error ?? list.error ?? 'INTERNAL_ERROR');
        return;
      }
      setSummary(trust.data);
      setEvents(list.data.items);
      setTotal(list.data.total);
    }).catch(() => {
      if (!alive) return;
      setLoading(false);
      setError('INTERNAL_ERROR');
    });
    return () => {
      alive = false;
    };
  }, [client, ownerId, kind, page, refreshToken]);

  const changeKind = (value: string) => {
    setKind(value);
    setPage(1);
  };

  return { summary, events, total, kind, changeKind, page, setPage, pageSize: PAGE_SIZE, loading, error };
};

export type TrustDetail = ReturnType<typeof useTrustDetail>;
