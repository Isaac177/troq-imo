import { useCallback, useEffect, useState } from 'react';
import type { ChatApi } from './types';
import { usePolling } from './usePolling';

const INTERVAL_MS = 30_000;

export const useChatUnread = (api: ChatApi, enabled: boolean) => {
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

  usePolling(refresh, INTERVAL_MS, enabled);

  return { count, refresh };
};
