import { useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useConversations, type ChatConversation } from '@mungini/hooks';
import type { ChatListItem } from '@mungini/ui-web';
import { useDebouncedValue } from '@mungini/ui-web';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatChatStamp } from '@mungini/utils';
import { useChatCopy } from '@/hooks/messages/useChatCopy';
import { useGuestChatApi } from '@/hooks/messages/useGuestChatApi';
import { cityTimeZone } from '@/utils/posts/dates';

export const useMessagesView = () => {
  const api = useGuestChatApi();
  const t = useChatCopy();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { i18n } = useTranslation();
  const { status, city, realtime } = useSession();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [starting, setStarting] = useState(false);
  const debounced = useDebouncedValue(search, 300);
  const selected = params.get('conversation');
  const list = useConversations(api, { unread: filter === 'unread', search: debounced.trim() || undefined }, status === 'authenticated', { source: realtime, rooms: [] });
  const zone = cityTimeZone(city);

  const select = (id: string | null) => router.replace(id ? `${pathname}?conversation=${id}` : pathname, { scroll: false });

  const items = useMemo<ChatListItem[]>(
    () =>
      list.items.map((item: ChatConversation) => {
        const support = item.kind === 'SUPPORT' || item.kind === 'DIRECT';
        const subject = i18n.language === 'fr' ? item.subjectTitleFr : item.subjectTitleEn;
        return {
          id: item.id,
          title: support ? t('support') : item.ownerName || t(`kinds.${item.kind}`),
          subtitle: support ? '' : subject || t(`kinds.${item.kind}`),
          preview: item.lastBody ?? '',
          time: formatChatStamp(item.lastAt, zone, { today: t('today'), yesterday: t('yesterday') }),
          unread: item.unreadCount,
          closed: item.status === 'CLOSED',
          badge: item.status === 'CLOSED' ? t('closedBadge') : undefined,
          avatarUrl: support ? null : item.ownerLogoUrl,
          support,
        };
      }),
    [list.items, i18n.language, zone, t],
  );

  const contactSupport = async () => {
    setStarting(true);
    try {
      const conversation = await api.start({ kind: 'SUPPORT' });
      await list.reload();
      select(conversation.id);
    } finally {
      setStarting(false);
    }
  };

  return {
    status,
    selected,
    select,
    items,
    list,
    filter,
    setFilter,
    search,
    setSearch,
    starting,
    contactSupport,
    filters: [
      { value: 'all', label: t('filters.all') },
      { value: 'unread', label: t('filters.unread') },
    ],
    labels: {
      title: t('title'),
      subtitle: t('subtitle'),
      empty: filter === 'unread' ? t('emptyUnread') : t('empty'),
      choose: t('choose'),
      back: t('back'),
      search: t('search'),
      support: t('contactSupport'),
      list: t('listLabel'),
    },
  };
};
