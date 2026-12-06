import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { useCityTimezone } from '@/hooks/assistantCredits/useCityTimezone';
import { getLive, getSessions } from '@/services/insights/insights.api';
import type { SessionRow } from '@/types/insights/insights';
import { toBars } from '@/utils/insights/bars';
import { sessionColumns } from './useSessionColumns';
import { useInsightsData } from './useInsightsData';
import { useInsightsLabels } from './useInsightsLabels';

const PAGE_SIZE = 10;
const REFRESH_MS = 15000;

export const useLiveInsights = () => {
  const { client, city } = useSession();
  const labels = useInsightsLabels();
  const t = labels.t;
  const timezone = useCityTimezone();
  const live = useInsightsData((sessionClient) => getLive(sessionClient), 0, { refreshMs: REFRESH_MS });
  const [onlyActive, setOnlyActive] = useState(false);
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<SessionRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPage(1);
  }, [onlyActive, city]);

  useEffect(() => {
    if (!live.allowed) return;
    let current = true;
    setLoading(true);
    void getSessions(client, { page, pageSize: PAGE_SIZE, active: onlyActive })
      .then((result) => {
        if (!current) return;
        setRows(result.data?.items ?? []);
        setTotal(result.data?.total ?? 0);
        setError(result.data ? null : labels.error(result.error));
      })
      .catch(() => current && setError(labels.error(null)))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [client, city, live.allowed, page, onlyActive]);

  const data = live.data;
  return {
    t,
    allowed: live.allowed,
    error: live.error,
    reload: live.reload,
    data,
    minutes: (data?.minutes ?? []).map((item) => ({ key: item.minute, label: item.minute, value: item.events })),
    screens: toBars(data?.activeScreens ?? [], (item) => item.devices ?? 0, (item) => item.key),
    recent: data?.recent ?? [],
    timezone,
    table: { rows, total, page, pageSize: PAGE_SIZE, setPage, loading, error, columns: sessionColumns(t, timezone) },
    onlyActive,
    setOnlyActive,
  };
};
