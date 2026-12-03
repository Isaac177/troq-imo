import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChatConversation } from '@mungini/hooks';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatChatStamp } from '@mungini/utils';
import { useCities } from '@/hooks/cities/useCities';
import { useOwnerContext } from '@/hooks/host/useOwnerContext';
import { useChatApi, type ChatMode } from '@/hooks/messages/useChatApi';
import { useChatCopy } from '@/hooks/messages/useChatCopy';
import { useConversationList } from '@/hooks/messages/useConversationList';
import type { ConversationRowModel } from '@/types/messages/messages';

const defaultTimeZone = 'Africa/Lubumbashi';

export const useMessagesScreen = (active: boolean, onOpenChat: (id: string, host: boolean) => void) => {
  const host = useOwnerContext();
  const [mode, setMode] = useState<ChatMode>('guest');
  const hostMode = mode === 'host' && host.isOwner;
  const api = useChatApi(hostMode ? 'host' : 'guest', host.ownerId);
  const t = useChatCopy();
  const { t: tHost } = useTranslation('mobileHost');
  const { t: tCommon } = useTranslation('common');
  const { i18n } = useTranslation();
  const { client, city, status } = useSession();
  const { cities } = useCities(client);
  const [filter, setFilter] = useState('all');
  const [starting, setStarting] = useState(false);
  const list = useConversationList(filter === 'unread', status === 'authenticated', hostMode ? 'host' : 'guest', host.ownerId);
  const { reload } = list;
  const wasActive = useRef(active);

  useEffect(() => {
    if (active && !wasActive.current) void reload(true);
    wasActive.current = active;
  }, [active, reload]);

  const zone = cities.find((item) => item.code === city)?.timezone ?? defaultTimeZone;
  const french = i18n.language.startsWith('fr');

  const rows = useMemo<ConversationRowModel[]>(
    () =>
      list.items.map((item: ChatConversation) => {
        const support = item.kind === 'SUPPORT' || item.kind === 'DIRECT';
        const subject = french ? item.subjectTitleFr : item.subjectTitleEn;
        return {
          id: item.id,
          title: support ? t('support') : (hostMode ? item.userName : item.ownerName) || t(`kinds.${item.kind}`),
          subtitle: support ? '' : subject || t(`kinds.${item.kind}`),
          preview: item.lastBody ?? '',
          time: formatChatStamp(item.lastAt, zone, { today: t('today'), yesterday: t('yesterday') }),
          unread: item.unreadCount,
          closed: item.status === 'CLOSED',
          avatarUrl: support ? null : hostMode ? item.userAvatarUrl : item.ownerLogoUrl,
        };
      }),
    [list.items, french, zone, t, hostMode],
  );

  const contactSupport = async () => {
    setStarting(true);
    try {
      const conversation = await api.start({ kind: 'SUPPORT' });
      onOpenChat(conversation.id, hostMode);
    } catch {
      return;
    } finally {
      setStarting(false);
    }
  };

  return {
    state: list.failed ? ('error' as const) : list.loading ? ('loading' as const) : rows.length === 0 ? ('empty' as const) : ('ready' as const),
    rows,
    loadingMore: list.loadingMore,
    loadMore: list.loadMore,
    refresh: () => list.reload(false),
    retry: () => void list.reload(false),
    filter,
    setFilter,
    mode,
    setMode: (value: string) => setMode(value as ChatMode),
    showModes: host.isOwner,
    modeItems: [
      { value: 'guest', label: tHost('messages.asBuyer') },
      { value: 'host', label: tHost('messages.asHost') },
    ],
    hostMode,
    starting,
    contactSupport: () => void contactSupport(),
    filters: [
      { value: 'all', label: t('filters.all') },
      { value: 'unread', label: t('filters.unread') },
    ],
    labels: {
      title: t('title'),
      empty: filter === 'unread' ? t('emptyUnread') : t('empty'),
      support: t('contactSupport'),
      closed: t('closedBadge'),
      filters: t('listLabel'),
      error: t('threadError'),
      retry: tCommon('retry'),
    },
  };
};

export type MessagesScreenView = ReturnType<typeof useMessagesScreen>;
