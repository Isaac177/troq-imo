import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import type { SessionClient } from '@mungini/session';
import type { InsightsResult } from '@/types/insights/insights';
import { useInsightsLabels } from './useInsightsLabels';

type Options = { refreshMs?: number };

export const useInsightsData = <T,>(load: (client: SessionClient, days: number) => Promise<InsightsResult<T>>, initialDays: number, options: Options = {}) => {
  const { client, city, can } = useSession();
  const labels = useInsightsLabels();
  const allowed = can('analytics.read');
  const [days, setDays] = useState(initialDays);
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const fetchNow = useCallback(async () => {
    if (!allowed) return;
    setLoading(true);
    try {
      const result = await load(client, days);
      setData(result.data);
      setError(result.data ? null : labels.error(result.error));
    } catch {
      setError(labels.error(null));
    } finally {
      setLoading(false);
    }
  }, [client, city, allowed, days, reloadKey]);

  useEffect(() => {
    void fetchNow();
  }, [fetchNow]);

  useEffect(() => {
    if (!options.refreshMs) return;
    const timer = setInterval(() => setReloadKey((value) => value + 1), options.refreshMs);
    return () => clearInterval(timer);
  }, [options.refreshMs]);

  return { t: labels.t, allowed, days, setDays, data, loading, error, reload: () => setReloadKey((value) => value + 1) };
};

export type InsightsDataView<T> = ReturnType<typeof useInsightsData<T>>;
