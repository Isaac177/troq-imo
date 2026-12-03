import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChatApi, ChatConversation, ChatImageUpload, ChatMessage } from './types';
import type { RealtimeFrame, RealtimeSource } from '../realtime/types';
import { useRealtimeRefresh } from '../realtime/useRealtimeRefresh';
import { usePolling } from './usePolling';

const PAGE_SIZE = 50;
const INTERVAL_MS = 8_000;
const LIVE_INTERVAL_MS = 120_000;
const EVENTS = ['chat.message', 'chat.conversation', 'chat.read'];

export const useChatThread = (api: ChatApi, conversationId: string | null, viewerSide: string, onActivity?: () => void, source?: RealtimeSource) => {
  const [conversation, setConversation] = useState<ChatConversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [oldestPage, setOldestPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastId = useRef<string | null>(null);
  const activity = useRef(onActivity);
  activity.current = onActivity;

  useEffect(() => {
    lastId.current = messages.at(-1)?.id ?? null;
  }, [messages]);

  const open = useCallback(async () => {
    if (!conversationId) return;
    setLoading(true);
    setError(null);
    try {
      const first = await api.messages(conversationId, { page: 1, pageSize: PAGE_SIZE });
      const lastPage = Math.max(1, Math.ceil(first.messages.total / PAGE_SIZE));
      const view = lastPage === 1 ? first : await api.messages(conversationId, { page: lastPage, pageSize: PAGE_SIZE });
      setConversation(view.conversation);
      setMessages(view.messages.items);
      setOldestPage(lastPage);
      await api.markRead(conversationId);
      activity.current?.();
    } catch {
      setError('load');
    } finally {
      setLoading(false);
    }
  }, [api, conversationId]);

  useEffect(() => {
    setConversation(null);
    setMessages([]);
    lastId.current = null;
    if (conversationId) void open();
  }, [conversationId, open]);

  const poll = useCallback(async () => {
    if (!conversationId || loading || !lastId.current) return;
    try {
      const view = await api.messages(conversationId, { afterId: lastId.current, page: 1, pageSize: PAGE_SIZE });
      setConversation(view.conversation);
      if (view.messages.items.length > 0) {
        setMessages((current) => [...current, ...view.messages.items.filter((item) => !current.some((known) => known.id === item.id))]);
        if (view.messages.items.some((item) => item.senderSide !== viewerSide)) {
          await api.markRead(conversationId);
          activity.current?.();
        }
      }
    } catch {
      return;
    }
  }, [api, conversationId, loading, viewerSide]);

  const scope = useMemo(() => (source && conversationId ? { source, rooms: [`conversation:${conversationId}`] } : undefined), [source, conversationId]);
  const accept = useCallback((frame: RealtimeFrame) => frame.event === 'chat.conversation' || frame.data.conversationId === conversationId, [conversationId]);
  const listening = useRealtimeRefresh(scope, EVENTS, () => void poll(), accept);
  usePolling(poll, listening ? LIVE_INTERVAL_MS : INTERVAL_MS, Boolean(conversationId));

  const earlier = useCallback(async () => {
    if (!conversationId || oldestPage <= 1) return;
    const previous = oldestPage - 1;
    const view = await api.messages(conversationId, { page: previous, pageSize: PAGE_SIZE });
    setMessages((current) => [...view.messages.items, ...current]);
    setOldestPage(previous);
  }, [api, conversationId, oldestPage]);

  const send = useCallback(
    async (body: string, image?: ChatImageUpload): Promise<boolean> => {
      if (!conversationId) return false;
      setSending(true);
      setError(null);
      try {
        const message = await api.send(conversationId, body, image);
        setMessages((current) => (current.some((item) => item.id === message.id) ? current : [...current, message]));
        activity.current?.();
        return true;
      } catch (failure) {
        setError(failure instanceof Error && failure.message ? failure.message : 'send');
        return false;
      } finally {
        setSending(false);
      }
    },
    [api, conversationId],
  );

  return { conversation, messages, loading, sending, error, send, earlier, hasEarlier: oldestPage > 1, reload: open };
};
