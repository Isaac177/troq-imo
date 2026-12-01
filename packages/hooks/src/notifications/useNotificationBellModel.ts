import { useCallback, useMemo, useState } from 'react';
import type { RealtimeSource } from '../realtime/types';
import { internalLink } from './deepLink';
import { playNotificationSound } from './sound';
import type { NotificationApi, NotificationItem, NotificationRow } from './types';
import { useNotificationFeed } from './useNotificationFeed';

type Options = {
  api: NotificationApi;
  realtime: RealtimeSource;
  enabled: boolean;
  soundUrl: string;
  navigate: (path: string) => void;
  formatTime: (iso: string) => string;
  allPath: string;
  onArrive?: (items: NotificationItem[]) => void;
};

export const useNotificationBellModel = ({ api, realtime, enabled, soundUrl, navigate, formatTime, allPath, onArrive }: Options) => {
  const [open, setOpen] = useState(false);
  const feed = useNotificationFeed(api, enabled, { source: realtime, rooms: [] }, (items) => {
    playNotificationSound(soundUrl);
    onArrive?.(items);
  });

  const rows = useMemo<NotificationRow[]>(
    () => feed.items.map((item) => ({ id: item.id, title: item.title, body: item.body, time: formatTime(item.createdAt), read: item.read })),
    [feed.items, formatTime],
  );

  const select = useCallback(
    (id: string) => {
      const item = feed.items.find((candidate) => candidate.id === id);
      if (!item) return;
      setOpen(false);
      if (!item.read) void feed.markRead(id);
      navigate(internalLink(item.deepLink) ?? allPath);
    },
    [feed, navigate, allPath],
  );

  const viewAll = useCallback(() => {
    setOpen(false);
    navigate(allPath);
  }, [navigate, allPath]);

  return { rows, unread: feed.unread, loading: feed.loading, error: feed.error, open, setOpen: (value: boolean) => {
    setOpen(value);
    if (value) void feed.refresh();
  }, select, viewAll, markAll: feed.markAllRead, retry: feed.refresh };
};
