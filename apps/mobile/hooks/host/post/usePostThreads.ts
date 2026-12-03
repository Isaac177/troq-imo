import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { formatDateTime } from '@mungini/utils';
import { useNamespaceCopy } from '@/hooks/account/useNamespaceCopy';
import { useHostLabels } from '@/hooks/host/useHostLabels';
import { getPostThread, listPostThreads, sendPostMessage, type PostMessage, type PostThread } from '@/services/host/threads.api';
import { hostTimeZone } from '@/utils/host/zone';

export const usePostThreads = (ownerId: string, listingId: string) => {
  const { client } = useSession();
  const copy = useNamespaceCopy('ownerPosts');
  const labels = useHostLabels();
  const [threads, setThreads] = useState<PostThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [messages, setMessages] = useState<PostMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  const loadThreads = useCallback(async () => {
    const result = await listPostThreads(client, ownerId, listingId, 1, 20);
    if (result.data) setThreads(result.data.items);
    else setError(labels.error(result.error));
  }, [client, ownerId, listingId]);

  useEffect(() => {
    setLoading(true);
    void loadThreads().finally(() => setLoading(false));
  }, [loadThreads]);

  const loadMessages = useCallback(
    async (threadId: string) => {
      const result = await getPostThread(client, ownerId, listingId, threadId);
      if (result.data) setMessages([...result.data.messages.items].reverse());
      else setError(labels.error(result.error));
    },
    [client, ownerId, listingId],
  );

  useEffect(() => {
    setMessages([]);
    setDraft('');
    if (openId) void loadMessages(openId);
  }, [openId, loadMessages]);

  const send = async () => {
    if (!openId || !draft.trim()) return;
    setSending(true);
    setError(null);
    const result = await sendPostMessage(client, ownerId, listingId, openId, draft.trim());
    setSending(false);
    if (result.error) {
      setError(labels.error(result.error));
      return;
    }
    setDraft('');
    await Promise.all([loadMessages(openId), loadThreads()]);
  };

  return {
    loading,
    error,
    items: threads.map((thread) => ({ id: thread.id, name: thread.buyerName, unread: thread.unreadCount, last: formatDateTime(thread.lastMessageAt, hostTimeZone) })),
    opened: threads.find((thread) => thread.id === openId)?.buyerName ?? null,
    open: setOpenId,
    close: () => setOpenId(null),
    messages: messages.map((message) => ({ id: message.id, body: message.body, mine: message.senderRole !== 'BUYER', time: formatDateTime(message.createdAt, hostTimeZone) })),
    draft,
    setDraft,
    sending,
    send,
    labels: { title: copy('conversations'), empty: copy('noConversations'), reply: copy('reply'), send: copy('send') },
  };
};

export type PostThreadsView = ReturnType<typeof usePostThreads>;
