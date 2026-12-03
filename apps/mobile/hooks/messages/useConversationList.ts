import { useCallback, useEffect, useMemo, useState } from 'react';
import { usePolling, useRealtimeRefresh, type ChatConversation } from '@mungini/hooks';
import { useSession } from '@mungini/session';
import { useChatApi, type ChatMode } from '@/hooks/messages/useChatApi';

const pageSize = 20;
const pollMs = 20_000;
const liveMs = 120_000;

export const useConversationList = (unread: boolean, enabled: boolean, mode: ChatMode = 'guest', ownerId: string | null = null) => {
  const api = useChatApi(mode, ownerId);
  const [items, setItems] = useState<ChatConversation[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failed, setFailed] = useState(false);

  const query = useCallback((target: number) => api.list({ unread: unread || undefined, page: target, pageSize }), [api, unread]);

  const reload = useCallback(
    async (quiet: boolean) => {
      if (!quiet) setLoading(true);
      try {
        const first = await query(1);
        setItems((current) => (quiet ? [...first.items, ...current.filter((item) => !first.items.some((fresh) => fresh.id === item.id))] : first.items));
        setTotal(first.total);
        if (!quiet) setPage(1);
        setFailed(false);
      } catch {
        if (!quiet) setFailed(true);
      } finally {
        setLoading(false);
      }
    },
    [query],
  );

  useEffect(() => {
    if (enabled) void reload(false);
  }, [enabled, reload]);

  const { realtime } = useSession();
  const scope = useMemo(() => ({ source: realtime, rooms: mode === 'host' && ownerId ? [`owner:${ownerId}`] : [] }), [realtime, mode, ownerId]);
  const listening = useRealtimeRefresh(enabled ? scope : undefined, ['chat.message', 'chat.conversation'], () => void reload(true));
  usePolling(() => reload(true), listening ? liveMs : pollMs, enabled);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || failed || items.length >= total) return;
    setLoadingMore(true);
    void query(page + 1)
      .then((next) => {
        setItems((current) => [...current, ...next.items.filter((item) => !current.some((known) => known.id === item.id))]);
        setTotal(next.total);
        setPage(next.page);
      })
      .catch(() => undefined)
      .finally(() => setLoadingMore(false));
  }, [failed, items.length, loading, loadingMore, page, query, total]);

  return { items, loading, loadingMore, failed, loadMore, reload };
};
