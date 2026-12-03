import { useMemo, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatDateTime, formatNumber } from '@mungini/utils';
import { useCities } from '@/hooks/cities/useCities';
import { useOwnerContext } from '@/hooks/host/useOwnerContext';
import { useNotificationsFeed } from '@/hooks/notifications/useNotificationsFeed';
import { useShellCounts } from '@/hooks/notifications/useShellCounts';
import type { InboxAudience } from '@/services/notifications/notifications.api';
import type { NotificationFilter, NotificationRowModel } from '@/types/notifications/notifications';
import { resolveShellTarget } from '@/utils/notifications/deepLink';
import { notificationAppearance } from '@/utils/notifications/notificationAppearance';
import { requestShellTarget } from '@/utils/notifications/shellNavigation';

const typeKeys: Record<string, string> = {
  MESSAGE: 'types.message',
  TICKET_UPDATE: 'types.ticketUpdate',
  TICKET_ASSIGNED: 'types.ticketAssigned',
  TICKET_COMMENT: 'types.ticketComment',
  TICKET_RESOLVED: 'types.ticketResolved',
  SYSTEM_UPDATE: 'types.systemUpdate',
  SECURITY_ALERT: 'types.securityAlert',
  PAYMENT_UPDATE: 'types.paymentUpdate',
  ORDER_UPDATE: 'types.orderUpdate',
  REVIEW_RECEIVED: 'types.reviewReceived',
  ANNOUNCEMENT: 'types.announcement',
  REMINDER: 'types.reminder',
  PROMOTION: 'types.promotion',
  INFO: 'types.info',
  ALERT: 'types.alert',
};

const withCount = (label: string, count: number) => (count > 0 ? `${label} (${count})` : label);

export const useNotificationsScreen = () => {
  const { client, city } = useSession();
  const { t: raw, i18n } = useTranslation('guestNotifications');
  const t = raw as unknown as (key: string) => string;
  const { cities } = useCities(client);
  const host = useOwnerContext();
  const counts = useShellCounts();
  const [selected, setSelected] = useState<InboxAudience>('guest');
  const [filter, setFilter] = useState<NotificationFilter>('all');
  const audience: InboxAudience = host.canRead ? selected : 'guest';
  const feed = useNotificationsFeed(audience, filter, i18n.language);
  const timezone = cities.find((item) => item.code === city)?.timezone ?? 'UTC';

  const rows = useMemo<NotificationRowModel[]>(
    () =>
      feed.items.map((item) => {
        const appearance = notificationAppearance(item.type);
        return {
          id: item.id,
          title: item.title,
          body: item.body,
          typeLabel: t(typeKeys[item.type] ?? 'types.unknown'),
          timestamp: formatDateTime(item.createdAt, timezone),
          read: item.read,
          icon: appearance.icon,
          tone: appearance.tone,
          onPress: () => {
            feed.markRead(item);
            const target = resolveShellTarget(item.deepLink, audience);
            if (target) requestShellTarget(target);
          },
        };
      }),
    [feed.items, audience, timezone, i18n.language, feed.markRead],
  );

  const unread = feed.unread;

  return {
    rows,
    state: feed.state,
    loadingMore: feed.loadingMore,
    busy: feed.busy,
    actionFailed: feed.actionFailed,
    canMarkAll: Boolean(unread) && !feed.busy,
    summary: unread === null ? '' : unread > 0 ? t('unreadSummary').replace('{count}', formatNumber(unread, i18n.language)) : t('allRead'),
    audience,
    audienceItems: host.canRead
      ? [
          { value: 'guest', label: withCount(t('audiencePersonal'), counts.guestNotifications) },
          { value: 'owner', label: withCount(t('audienceBusiness'), counts.ownerNotifications) },
        ]
      : [],
    changeAudience: (value: string) => {
      if (value !== 'guest' && value !== 'owner') return;
      setSelected(value);
      setFilter('all');
    },
    filter,
    filterItems: [
      { value: 'all', label: t('all') },
      { value: 'unread', label: unread ? `${t('unread')} (${unread})` : t('unread') },
    ],
    changeFilter: (value: string) => {
      if (value === 'all' || value === 'unread') setFilter(value);
    },
    emptyText: filter === 'unread' ? t('emptyUnread') : t('emptyAll'),
    emptyHint: filter === 'unread' ? t('emptyUnreadHint') : t('emptyAllHint'),
    labels: { title: t('title'), filter: t('filter'), markAllRead: t('markAllRead'), error: t('error'), retry: t('retry'), actionError: t('actionError') },
    reload: () => feed.reload(true),
    retry: () => feed.reload(false),
    loadMore: feed.loadMore,
    markAllRead: () => void feed.markAllRead(),
  };
};
