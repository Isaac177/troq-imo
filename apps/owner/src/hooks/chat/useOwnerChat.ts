import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useChatSafety, useChatThread, useConversations, type ChatConversation, type ChatMessage } from '@mungini/hooks';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import type { ChatBubbleModel, ChatListItem } from '@mungini/ui-web';
import { buildChatSafetyLabels, toast, useDebouncedValue } from '@mungini/ui-web';
import { formatChatDay, formatDateTime, formatTime } from '@mungini/utils';
import { ownerChatApi } from '@/services/chat/chat.api';

type Copy = (key: string, options?: Record<string, string | number>) => string;

export const useOwnerChat = (timezone: string) => {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'chat') as unknown as Copy;
  const { client, session, can, realtime } = useSession();
  const [params, setParams] = useSearchParams();
  const owners = (session?.owners ?? []).filter((owner) => can('messages.write', owner.ownerId));
  const requested = params.get('owner') ?? '';
  const ownerId = owners.some((owner) => owner.ownerId === requested) ? requested : owners[0]?.ownerId ?? '';
  const selected = params.get('conversation');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [starting, setStarting] = useState(false);
  const term = useDebouncedValue(search, 300);
  const api = useMemo(() => ownerChatApi(client, ownerId), [client, ownerId]);
  const list = useConversations(
    api,
    { unread: filter === 'unread', kind: ['POST', 'RESERVATION', 'SUPPORT'].includes(filter) ? filter : undefined, search: term.trim() || undefined },
    Boolean(ownerId),
    { source: realtime, rooms: ownerId ? [`owner:${ownerId}`] : [] },
  );
  const thread = useChatThread(api, selected, 'OWNER', list.reload, realtime);
  const safety = useChatSafety(api, thread.conversation, 'OWNER', thread.reload);
  const { reported, dismissReported } = safety;

  useEffect(() => {
    if (!reported) return;
    toast({ title: t('safety.reported'), tone: 'success' });
    dismissReported();
  }, [reported, dismissReported, t]);

  const update = (values: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    Object.entries(values).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next, { replace: true });
  };

  const items = useMemo<ChatListItem[]>(
    () =>
      list.items.map((item: ChatConversation) => {
        const support = item.kind === 'SUPPORT' || item.kind === 'DIRECT';
        const subject = i18n.language.startsWith('fr') ? item.subjectTitleFr : item.subjectTitleEn;
        return {
          id: item.id,
          title: support ? t('support') : item.userName || t('guest'),
          subtitle: support ? '' : subject || t(`kinds.${item.kind}`),
          preview: item.lastBody ?? '',
          time: formatDateTime(item.lastAt, timezone),
          unread: item.unreadCount,
          closed: item.status === 'CLOSED',
          badge: item.status === 'CLOSED' ? t('closedBadge') : t(`kinds.${item.kind}`),
          avatarUrl: support ? null : item.userAvatarUrl,
          support,
        };
      }),
    [list.items, i18n.language, timezone, t],
  );

  const bubbles = useMemo<ChatBubbleModel[]>(
    () =>
      thread.messages.map((message: ChatMessage) => ({
        id: message.id,
        mine: message.senderSide === 'OWNER',
        system: message.kind === 'SYSTEM',
        avatarUrl: message.senderAvatarUrl,
        imageUrl: message.imageUrl,
        support: message.senderSide === 'STAFF',
        name: message.senderSide === 'STAFF' ? t('support') : message.senderName,
        body: message.body,
        time: formatTime(message.createdAt, timezone),
        day: formatChatDay(message.createdAt, timezone, { today: t('today'), yesterday: t('yesterday') }),
      })),
    [thread.messages, timezone, t],
  );

  const contactSupport = async () => {
    setStarting(true);
    try {
      const conversation = await api.start({ kind: 'SUPPORT' });
      await list.reload();
      update({ conversation: conversation.id });
    } finally {
      setStarting(false);
    }
  };

  return {
    owners: owners.map((owner) => ({ value: owner.ownerId, label: owner.displayName })),
    ownerId,
    setOwnerId: (id: string) => update({ owner: id, conversation: null }),
    selected,
    select: (id: string | null) => update({ conversation: id }),
    items,
    list,
    thread,
    bubbles,
    closed: thread.conversation?.status === 'CLOSED',
    safety,
    safetyLabels: buildChatSafetyLabels(t),
    blocked: safety.blockedByMe ? ('me' as const) : safety.blockedByOther ? ('other' as const) : null,
    filter,
    setFilter,
    search,
    setSearch,
    starting,
    contactSupport,
    filters: [
      { value: 'all', label: t('filters.all') },
      { value: 'unread', label: t('filters.unread') },
      { value: 'POST', label: t('filters.posts') },
      { value: 'RESERVATION', label: t('filters.reservations') },
      { value: 'SUPPORT', label: t('filters.support') },
    ],
    labels: {
      title: t('title'),
      subtitle: t('subtitle'),
      owner: t('ownerSelect'),
      empty: filter === 'unread' ? t('emptyUnread') : t('empty'),
      choose: t('choose'),
      back: t('back'),
      search: t('search'),
      support: t('contactSupport'),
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
        blockedByYou: t('safety.blockedByYou'),
        blockedByOther: t('safety.blockedByOther'),
      },
    },
  };
};
