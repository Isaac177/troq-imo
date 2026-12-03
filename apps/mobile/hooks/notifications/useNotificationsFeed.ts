import { useCallback, useEffect, useState } from 'react';
import { useRealtimeRefresh } from '@mungini/hooks';
import { useSession } from '@mungini/session';
import {
  getUnreadCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type InboxAudience,
} from '@/services/notifications/notifications.api';
import type { Notification, NotificationFilter } from '@/types/notifications/notifications';

type State = 'loading' | 'ready' | 'error';

export const useNotificationsFeed = (audience: InboxAudience, filter: NotificationFilter, language: string) => {
  const { client, status, realtime } = useSession();
  const [items, setItems] = useState<Notification[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [unread, setUnread] = useState<number | null>(null);
  const [state, setState] = useState<State>('loading');
  const [loadingMore, setLoadingMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionFailed, setActionFailed] = useState(false);
  const enabled = status === 'authenticated';

  const load = useCallback(
    async (quiet: boolean) => {
      if (!quiet) setState('loading');
      try {
        const [first, count] = await Promise.all([listNotifications(client, 1, filter, language, audience), getUnreadCount(client, audience)]);
        setItems(first.items);
        setTotal(first.total);
        setPage(1);
        setUnread(count);
        setState('ready');
      } catch {
        if (!quiet) setState('error');
      }
    },
    [client, filter, language, audience],
  );

  useEffect(() => {
    if (enabled) void load(false);
  }, [enabled, load]);

  useRealtimeRefresh(enabled ? { source: realtime, rooms: [] } : undefined, ['notification'], () => void load(true));

  const loadMore = useCallback(() => {
    if (state !== 'ready' || loadingMore || items.length >= total) return;
    setLoadingMore(true);
    void listNotifications(client, page + 1, filter, language, audience)
      .then((next) => {
        setItems((current) => [...current, ...next.items.filter((item) => !current.some((known) => known.id === item.id))]);
        setTotal(next.total);
        setPage(next.page);
      })
      .catch(() => undefined)
      .finally(() => setLoadingMore(false));
  }, [audience, client, filter, items.length, language, loadingMore, page, state, total]);

  const markRead = useCallback(
    (item: Notification) => {
      if (item.read) return;
      setActionFailed(false);
      setItems((current) => (filter === 'unread' ? current.filter((row) => row.id !== item.id) : current.map((row) => (row.id === item.id ? { ...row, read: true } : row))));
      setUnread((value) => (value === null ? null : Math.max(0, value - 1)));
      void markNotificationRead(client, item.id, audience).catch(() => {
        setActionFailed(true);
        void load(true);
      });
    },
    [audience, client, filter, load],
  );

  const markAllRead = useCallback(async () => {
    if (busy || !unread) return;
    setBusy(true);
    setActionFailed(false);
    try {
      await markAllNotificationsRead(client, audience);
      await load(true);
    } catch {
      setActionFailed(true);
    } finally {
      setBusy(false);
    }
  }, [audience, busy, client, load, unread]);

  return { items, state, unread, busy, loadingMore, actionFailed, reload: load, loadMore, markRead, markAllRead };
};
