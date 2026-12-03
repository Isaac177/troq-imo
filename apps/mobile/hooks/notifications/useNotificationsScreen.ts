import { useEffect, useState } from 'react';
import { LayoutAnimation } from 'react-native';
import { useRealtimeRefresh } from '@mungini/hooks';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatDateTime, formatNumber } from '@mungini/utils';
import { useOwnerContext } from '@/hooks/host/useOwnerContext';
import { useCities } from '@/hooks/cities/useCities';
import { useShellCounts } from '@/hooks/notifications/useShellCounts';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import { resolveShellTarget } from '@/utils/notifications/deepLink';
import { requestShellTarget } from '@/utils/notifications/shellNavigation';
import {
  getUnreadCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/services/notifications/notifications.api';
import type { InboxAudience } from '@/services/notifications/notifications.api';
import type {
  Notification,
  NotificationFilter,
  NotificationPage,
  NotificationRowModel,
} from '@/types/notifications/notifications';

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

const priorityKeys: Record<string, string> = {
  LOW: 'priorities.low',
  NORMAL: 'priorities.normal',
  HIGH: 'priorities.high',
  URGENT: 'priorities.urgent',
};

const withCount = (label: string, count: number) => (count > 0 ? `${label} (${count})` : label);

export const useNotificationsScreen = () => {
  const { client, status, city, realtime } = useSession();
  const { t: raw, i18n } = useTranslation('guestNotifications');
  const { t: tCommon } = useTranslation('common');
  const t = raw as unknown as (key: string) => string;
  const { cities } = useCities(client);
  const colors = useThemeColors();
  const host = useOwnerContext();
  const counts = useShellCounts();
  const [audience, setAudience] = useState<InboxAudience>('guest');
  const [filter, setFilter] = useState<NotificationFilter>('all');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<NotificationPage | null>(null);
  const [unread, setUnread] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [actionError, setActionError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useRealtimeRefresh({ source: realtime, rooms: [] }, ['notification'], () => setRefreshKey((value) => value + 1));

  const effective: InboxAudience = host.canRead ? audience : 'guest';

  useEffect(() => {
    if (status !== 'authenticated') return;
    let active = true;
    void getUnreadCount(client, effective)
      .then((value) => {
        if (active) setUnread(value);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, status, effective, refreshKey]);

  useEffect(() => {
    if (status !== 'authenticated') return;
    let active = true;
    setLoading(true);
    setError(false);
    setData(null);
    void listNotifications(client, page, filter, i18n.language, effective)
      .then((result) => {
        if (active) setData(result);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [client, status, page, filter, effective, i18n.language, refreshKey]);

  useEffect(() => {
    if (loading || error || !data || page <= 1) return;
    if (data.items.length === 0 && data.total > 0) setPage(page - 1);
  }, [loading, error, data, page]);

  const applyRead = (item: Notification) => {
    setData((current) => {
      if (!current) return current;
      if (filter === 'unread') {
        return {
          ...current,
          items: current.items.filter((row) => row.id !== item.id),
          total: Math.max(0, current.total - 1),
        };
      }
      return {
        ...current,
        items: current.items.map((row) =>
          row.id === item.id ? { ...row, read: true, readAt: row.readAt ?? new Date().toISOString() } : row,
        ),
      };
    });
    setUnread((value) => (value === null ? null : Math.max(0, value - 1)));
  };

  const markRead = (item: Notification) => {
    if (item.read) return;
    setActionError('');
    applyRead(item);
    void markNotificationRead(client, item.id, effective).catch(() => {
      setActionError(t('actionError'));
      setRefreshKey((value) => value + 1);
    });
  };

  const markAllRead = async () => {
    if (busy || !unread) return;
    setBusy(true);
    setActionError('');
    try {
      await markAllNotificationsRead(client, effective);
      setUnread(0);
      setData((current) => {
        if (!current) return current;
        if (filter === 'unread') return { ...current, items: [], total: 0 };
        return {
          ...current,
          items: current.items.map((row) => ({ ...row, read: true, readAt: row.readAt ?? new Date().toISOString() })),
        };
      });
      if (filter === 'unread' && page > 1) setPage(1);
    } catch {
      setActionError(t('actionError'));
      setRefreshKey((value) => value + 1);
    } finally {
      setBusy(false);
    }
  };

  const timezone = cities.find((item) => item.code === city)?.timezone ?? 'UTC';

  const rows: NotificationRowModel[] = (data?.items ?? []).map((item, index) => ({
    id: item.id,
    title: item.title,
    body: item.body,
    typeLabel: t(typeKeys[item.type] ?? 'types.unknown'),
    priorityLabel: t(priorityKeys[item.priority] ?? 'priorities.normal'),
    readLabel: item.read ? t('readState') : t('unreadState'),
    timestamp: formatDateTime(item.createdAt, timezone),
    read: item.read,
    statusColor: item.read ? colors.mutedForeground : colors.primary,
    last: index === (data?.items.length ?? 0) - 1,
    onPress: () => {
      markRead(item);
      const target = resolveShellTarget(item.deepLink, effective);
      if (target) requestShellTarget(target);
    },
  }));

  const changeAudience = (value: string) => {
    if (value !== 'guest' && value !== 'owner') return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setAudience(value);
    setFilter('all');
    setPage(1);
    setActionError('');
  };

  const changeFilter = (value: string) => {
    if (value !== 'all' && value !== 'unread') return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setFilter(value);
    setPage(1);
    setActionError('');
  };

  const changePage = (value: number) => {
    if (value < 1) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setPage(value);
    setActionError('');
  };

  const empty = Boolean(data && data.total === 0);

  return {
    audience: effective,
    audienceOptions: host.canRead ? [{ value: 'guest', label: withCount(t('audiencePersonal'), counts.guestNotifications) }, { value: 'owner', label: withCount(t('audienceBusiness'), counts.ownerNotifications) }] : [],
    changeAudience,
    filter,
    filterOptions: [
      { value: 'all', label: t('all') },
      { value: 'unread', label: unread === null || unread === 0 ? t('unread') : `${t('unread')} (${unread})` },
    ],
    changeFilter,
    rows,
    loading,
    busy,
    error,
    actionError,
    unread,
    unreadSummary:
      unread === null ? '' : unread > 0 ? t('unreadSummary').replace('{count}', formatNumber(unread, i18n.language)) : t('allRead'),
    hasData: data !== null,
    empty,
    emptyTitle: filter === 'unread' ? t('emptyUnread') : t('emptyAll'),
    emptyHint: filter === 'unread' ? t('emptyUnreadHint') : t('emptyAllHint'),
    showPagination: Boolean(data && data.total > data.pageSize),
    pagination: {
      page,
      pageCount: Math.max(1, Math.ceil((data?.total ?? 0) / (data?.pageSize || 1))),
      disabled: loading,
      onPageChange: changePage,
      pageLabel: tCommon('page'),
      previousLabel: tCommon('previous'),
      nextLabel: tCommon('next'),
      canPrevious: page > 1 && !loading,
      canNext: Boolean(data && page * data.pageSize < data.total) && !loading,
      onPrevious: () => changePage(page - 1),
      onNext: () => changePage(page + 1),
    },
    labels: {
      title: t('title'),
      filter: t('filter'),
      markAllRead: t('markAllRead'),
      loading: t('loading'),
      error: t('error'),
      retry: t('retry'),
    },
    retry: () => setRefreshKey((value) => value + 1),
    markAllRead: () => {
      void markAllRead();
    },
  };
};
