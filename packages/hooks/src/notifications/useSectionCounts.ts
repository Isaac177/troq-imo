import { useCallback, useEffect, useState } from 'react';
import { usePolling } from '../chat/usePolling';
import type { RealtimeScope } from '../realtime/types';
import { useRealtimeRefresh } from '../realtime/useRealtimeRefresh';

export type SectionCount = { path: string; count: number };

const POLL_MS = 90_000;
const LIVE_POLL_MS = 240_000;
const EVENTS = ['notification'];

export const useSectionCounts = (load: () => Promise<SectionCount[]>, enabled: boolean, live?: RealtimeScope) => {
  const [counts, setCounts] = useState<Record<string, number>>({});

  const refresh = useCallback(async () => {
    try {
      const rows = await load();
      setCounts(Object.fromEntries(rows.map((row) => [row.path, row.count])));
    } catch {
      return;
    }
  }, [load]);

  useEffect(() => {
    if (enabled) void refresh();
    else setCounts({});
  }, [enabled, refresh]);

  const listening = useRealtimeRefresh(enabled ? live : undefined, EVENTS, () => void refresh());
  usePolling(refresh, listening ? LIVE_POLL_MS : POLL_MS, enabled);

  return counts;
};
