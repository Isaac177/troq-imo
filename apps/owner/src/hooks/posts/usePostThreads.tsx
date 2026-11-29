import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { formatDateTime } from '@mungini/utils';
import { listCities } from '@/services/credits/credits.api';
import { getPostThread, listPostThreads, sendPostMessage } from '@/services/posts/threads.api';
import type { Post, PostMessage, PostThread } from '@/types/posts/posts';
import { usePostLabels } from '@/hooks/posts/usePostLabels';

const THREAD_PAGE = 20;
const MESSAGE_PAGE = 50;

export const usePostThreads = (post: Post) => {
  const labels = usePostLabels();
  const { client, city } = useSession();
  const [threads, setThreads] = useState<PostThread[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [messages, setMessages] = useState<PostMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [timezone, setTimezone] = useState('UTC');

  useEffect(() => {
    let active = true;
    void listCities(client).then(({ data }) => {
      const match = data?.data.find((item) => item.code === city);
      if (active && match) setTimezone(match.timezone);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, city]);

  const loadThreads = useCallback(async () => {
    const result = await listPostThreads(client, post.ownerId, post.id, page, THREAD_PAGE);
    if (result.error || !result.data) {
      setError(labels.error(result.error));
      return;
    }
    setThreads(result.data.items);
    setTotal(result.data.total);
  }, [client, post.ownerId, post.id, page]);

  useEffect(() => {
    setError(null);
    setLoading(true);
    void loadThreads().finally(() => setLoading(false));
  }, [loadThreads]);

  const loadMessages = useCallback(async (threadId: string) => {
    const result = await getPostThread(client, post.ownerId, post.id, threadId, 1, MESSAGE_PAGE);
    if (result.error || !result.data) {
      setError(labels.error(result.error));
      return;
    }
    setMessages([...result.data.messages.items].reverse());
  }, [client, post.ownerId, post.id]);

  useEffect(() => {
    setMessages([]);
    setDraft('');
    if (!openId) return;
    setMessagesLoading(true);
    void loadMessages(openId).finally(() => setMessagesLoading(false));
  }, [openId, loadMessages]);

  const send = async () => {
    if (!openId || !draft.trim()) return;
    setSending(true);
    setError(null);
    const result = await sendPostMessage(client, post.ownerId, post.id, openId, draft.trim());
    setSending(false);
    if (result.error) {
      setError(labels.error(result.error));
      return;
    }
    setDraft('');
    await Promise.all([loadMessages(openId), loadThreads()]);
  };

  const opened = threads.find((thread) => thread.id === openId) ?? null;
  return {
    t: labels.translate,
    threads,
    total,
    page,
    setPage,
    pageSize: THREAD_PAGE,
    loading,
    error,
    opened,
    open: (thread: PostThread) => setOpenId(thread.id),
    close: () => setOpenId(null),
    messages,
    messagesLoading,
    draft,
    setDraft,
    sending,
    send,
    stamp: (value: string) => formatDateTime(value, timezone),
  };
};

export type PostThreadsView = ReturnType<typeof usePostThreads>;
