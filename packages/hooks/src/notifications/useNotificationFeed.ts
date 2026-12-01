import { useCallback, useEffect, useRef, useState } from 'react';
import type { RealtimeScope } from '../realtime/types';
import { useRealtimeRefresh } from '../realtime/useRealtimeRefresh';
import { usePolling } from '../chat/usePolling';
import type { NotificationApi, NotificationItem } from './types';

const LIMIT = 8;
const POLL_MS = 60_000;
const LIVE_POLL_MS = 180_000;
const EVENTS = ['notification'];

export const useNotificationFeed = (api: NotificationApi, enabled: boolean, live: RealtimeScope | undefined, onArrive?: (items: NotificationItem[]) => void) => {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const known = useRef<Set<string> | null>(null);
  const arrive = useRef(onArrive);
  arrive.current = onArrive;

  const refresh = useCallback(async () => {
    try {
      const feed = await api.feed(LIMIT);
      const seen = known.current;
      if (seen) {
        const fresh = feed.items.filter((item) => !item.read && !seen.has(item.id));
        if (fresh.length > 0) arrive.current?.(fresh);
      }
      known.current = new Set(feed.items.map((item) => item.id));
      setItems(feed.items);
      setUnread(feed.unread);
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    known.current = null;
    if (enabled) void refresh();
    else {
      setItems([]);
      setUnread(0);
    }
  }, [enabled, refresh]);

  const listening = useRealtimeRefresh(enabled ? live : undefined, EVENTS, () => void refresh());
  usePolling(refresh, listening ? LIVE_POLL_MS : POLL_MS, enabled);

  const markRead = useCallback(
    async (id: string) => {
      setItems((current) => current.map((item) => (item.id === id ? { ...item, read: true } : item)));
      setUnread((value) => Math.max(0, value - 1));
      try {
        await api.markRead(id);
      } catch {
        void refresh();
      }
    },
    [api, refresh],
  );

  const markAllRead = useCallback(async () => {
    setItems((current) => current.map((item) => ({ ...item, read: true })));
    setUnread(0);
    try {
      await api.markAllRead();
    } catch {
      void refresh();
    }
  }, [api, refresh]);

  return { items, unread, loading, error, refresh, markRead, markAllRead };
};
