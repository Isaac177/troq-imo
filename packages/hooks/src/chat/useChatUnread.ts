import { useCallback, useEffect, useState } from 'react';
import type { ChatApi } from './types';
import type { RealtimeScope } from '../realtime/types';
import { useRealtimeRefresh } from '../realtime/useRealtimeRefresh';
import { usePolling } from './usePolling';

const INTERVAL_MS = 30_000;
const LIVE_INTERVAL_MS = 120_000;
const EVENTS = ['chat.message', 'chat.conversation'];

export const useChatUnread = (api: ChatApi, enabled: boolean, live?: RealtimeScope) => {
  const [count, setCount] = useState(0);

  const refresh = useCallback(async () => {
    try {
      setCount(await api.unread());
    } catch {
      return;
    }
  }, [api]);

  useEffect(() => {
    if (enabled) void refresh();
    else setCount(0);
  }, [enabled, refresh]);

  const listening = useRealtimeRefresh(enabled ? live : undefined, EVENTS, () => void refresh());
  usePolling(refresh, listening ? LIVE_INTERVAL_MS : INTERVAL_MS, enabled);

  return { count, refresh };
};
