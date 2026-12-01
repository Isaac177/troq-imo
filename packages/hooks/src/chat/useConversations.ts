import { useCallback, useEffect, useState } from 'react';
import type { ChatApi, ChatConversation, ChatListQuery } from './types';
import type { RealtimeScope } from '../realtime/types';
import { useRealtimeRefresh } from '../realtime/useRealtimeRefresh';
import { usePolling } from './usePolling';

const INTERVAL_MS = 20_000;
const LIVE_INTERVAL_MS = 120_000;
const EVENTS = ['chat.message', 'chat.conversation'];
const PAGE_SIZE = 20;

export const useConversations = (api: ChatApi, filters: Omit<ChatListQuery, 'page' | 'pageSize'>, enabled = true, live?: RealtimeScope) => {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<ChatConversation[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const key = JSON.stringify(filters);

  useEffect(() => {
    setPage(1);
  }, [key]);

  const load = useCallback(
    async (quiet: boolean) => {
      if (!quiet) setLoading(true);
      try {
        const result = await api.list({ ...filters, page, pageSize: PAGE_SIZE });
        setItems(result.items);
        setTotal(result.total);
        setError(false);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    },
    [api, key, page],
  );

  useEffect(() => {
    if (enabled) void load(false);
  }, [enabled, load]);

  const listening = useRealtimeRefresh(enabled ? live : undefined, EVENTS, () => void load(true));
  usePolling(() => load(true), listening ? LIVE_INTERVAL_MS : INTERVAL_MS, enabled);

  return { items, total, page, pageSize: PAGE_SIZE, setPage, loading, error, reload: () => load(false) };
};
