import type { SessionClient } from '@mungini/session';
import type { NotificationFilter, NotificationPage } from '@/types/notifications/notifications';

export const notificationsPageSize = 10;

export const listNotifications = async (
  client: SessionClient,
  page: number,
  filter: NotificationFilter,
  locale: string,
): Promise<NotificationPage> => {
  const result = await client.api.GET('/api/guest/notifications', {
    params: {
      query: {
        page,
        pageSize: notificationsPageSize,
        unreadOnly: filter === 'unread',
        locale,
      },
    },
  });
  if (!result.data) throw new Error(result.error?.error.code ?? 'NOTIFICATIONS_LOAD_FAILED');
  return result.data.data;
};

export const getUnreadCount = async (client: SessionClient): Promise<number> => {
  const result = await client.api.GET('/api/guest/notifications/unread-count');
  if (!result.data) throw new Error('NOTIFICATIONS_UNREAD_FAILED');
  return result.data.data.unread;
};

export const markNotificationRead = async (client: SessionClient, id: string): Promise<number> => {
  const result = await client.api.POST('/api/guest/notifications/{id}/read', { params: { path: { id } } });
  if (!result.data) throw new Error('NOTIFICATION_READ_FAILED');
  return result.data.data.updated;
};

export const markAllNotificationsRead = async (client: SessionClient): Promise<number> => {
  const result = await client.api.POST('/api/guest/notifications/read-all');
  if (!result.data) throw new Error('NOTIFICATIONS_READ_ALL_FAILED');
  return result.data.data.updated;
};
