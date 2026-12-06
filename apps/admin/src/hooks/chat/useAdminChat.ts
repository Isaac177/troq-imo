import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useChatThread, useConversations, type ChatConversation, type ChatMessage } from '@mungini/hooks';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import type { ChatBubbleModel, ChatListItem } from '@mungini/ui-web';
import { toast, useDebouncedValue } from '@mungini/ui-web';
import { formatChatDay, formatDateTime, formatTime } from '@mungini/utils';
import { adminChatApi, assignChat, setChatStatus } from '@/services/chat/chat.api';

type Copy = (key: string, options?: Record<string, string | number>) => string;

export const useAdminChat = (timezone: string) => {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'chat') as unknown as Copy;
  const { client, session, realtime } = useSession();
  const [params, setParams] = useSearchParams();
  const selected = params.get('conversation');
  const [status, setStatus] = useState('OPEN');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [newOpen, setNewOpen] = useState(false);
  const term = useDebouncedValue(search, 300);
  const api = useMemo(() => adminChatApi(client), [client]);
  const list = useConversations(api, {
    status,
    unread: filter === 'unread',
    kind: filter === 'SUPPORT' || filter === 'DIRECT' ? filter : undefined,
    search: term.trim() || undefined,
  }, true, { source: realtime, rooms: ['staff'] });
  const thread = useChatThread(api, selected, 'STAFF', list.reload, realtime);
  const me = session?.user.id ?? '';

  const select = (id: string | null) => {
    const next = new URLSearchParams(params);
    if (id) next.set('conversation', id);
    else next.delete('conversation');
    setParams(next, { replace: true });
  };

  const items = useMemo<ChatListItem[]>(
    () =>
      list.items.map((item: ChatConversation) => ({
        id: item.id,
        title: item.userName || item.ownerName || item.recordNumber,
        subtitle: item.ownerId ? t('admin.owner') : t('admin.user'),
        preview: item.lastBody ?? '',
        time: formatDateTime(item.lastAt, timezone),
        unread: item.unreadCount,
        closed: item.status === 'CLOSED',
        badge: item.assignedStaffId ? (item.assignedStaffId === me ? t('admin.assigned') : undefined) : t('admin.unassigned'),
        avatarUrl: item.userAvatarUrl ?? item.ownerLogoUrl,
      })),
    [list.items, timezone, me, t],
  );

  const bubbles = useMemo<ChatBubbleModel[]>(
    () =>
      thread.messages.map((message: ChatMessage) => ({
        id: message.id,
        mine: message.senderSide === 'STAFF',
        system: message.kind === 'SYSTEM',
        avatarUrl: message.senderAvatarUrl,
        imageUrl: message.imageUrl,
        name: message.senderName,
        body: message.body,
        time: formatTime(message.createdAt, timezone),
        day: formatChatDay(message.createdAt, timezone, { today: t('today'), yesterday: t('yesterday') }),
      })),
    [thread.messages, timezone, t],
  );

  const act = async (task: () => Promise<void>) => {
    try {
      await task();
      await Promise.all([thread.reload(), list.reload()]);
    } catch (failure) {
      const code = failure instanceof Error ? failure.message : '';
      toast({ title: t(`errors.${code}`, { defaultValue: t('errors.generic') }), tone: 'danger' });
    }
  };

  const current = thread.conversation;

  return {
    selected,
    select,
    items,
    list,
    thread,
    bubbles,
    closed: current?.status === 'CLOSED',
    current,
    mine: current?.assignedStaffId === me,
    status,
    setStatus,
    filter,
    setFilter,
    search,
    setSearch,
    newOpen,
    setNewOpen,
    toggleAssign: () => current && act(() => assignChat(client, current.id, current.assignedStaffId !== me)),
    toggleStatus: () => current && act(() => setChatStatus(client, current.id, current.status === 'OPEN' ? 'CLOSED' : 'OPEN')),
    onStarted: async (id: string) => {
      setNewOpen(false);
      await list.reload();
      select(id);
    },
    statuses: [
      { value: 'OPEN', label: t('admin.open') },
      { value: 'CLOSED', label: t('admin.closed') },
    ],
    filters: [
      { value: 'all', label: t('filters.all') },
      { value: 'unread', label: t('filters.unread') },
      { value: 'SUPPORT', label: t('admin.supportKind') },
      { value: 'DIRECT', label: t('admin.direct') },
    ],
    labels: {
      title: t('admin.title'),
      subtitle: t('admin.subtitle'),
      newConversation: t('admin.newConversation'),
      details: t('admin.details'),
      assign: current?.assignedStaffId === me ? t('admin.unassign') : t('admin.assignMe'),
      status: current?.status === 'OPEN' ? t('admin.close') : t('admin.reopen'),
      empty: filter === 'unread' ? t('emptyUnread') : t('empty'),
      choose: t('choose'),
      back: t('back'),
      search: t('search'),
      list: t('listLabel'),
      thread: {
        placeholder: t('placeholder'),
        send: t('send'),
        earlier: t('earlier'),
        empty: t('noMessages'),
        closed: t('closed'),
        error: thread.error && thread.error !== 'load' ? t(`errors.${thread.error}`, { defaultValue: t('errors.generic') }) : t('threadError'),
        retry: t('retry'),
        attach: t('attachImage'),
        removeImage: t('removeImage'),
        imageFailed: t('imageFailed'),
      },
    },
  };
};
