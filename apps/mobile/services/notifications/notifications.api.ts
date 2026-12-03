import type { SessionClient } from '@mungini/session';
import { extendedApi } from '@mungini/session';
import type { NotificationFilter, NotificationPage } from '@/types/notifications/notifications';

export const notificationsPageSize = 10;

export type InboxAudience = 'guest' | 'owner';

const base = (audience: InboxAudience) => `/api/${audience}/notifications`;

export const listNotifications = async (
  client: SessionClient,
  page: number,
  filter: NotificationFilter,
  locale: string,
  audience: InboxAudience = 'guest',
): Promise<NotificationPage> => {
  const result = await extendedApi(client).GET<NotificationPage>(base(audience), {
    params: { query: { page, pageSize: notificationsPageSize, unreadOnly: filter === 'unread', locale } },
  });
  if (!result.data) throw new Error(result.error?.error?.code ?? 'NOTIFICATIONS_LOAD_FAILED');
  return result.data.data;
};

export const getUnreadCount = async (client: SessionClient, audience: InboxAudience = 'guest'): Promise<number> => {
  const result = await extendedApi(client).GET<{ unread: number }>(`${base(audience)}/unread-count`);
  if (!result.data) throw new Error('NOTIFICATIONS_UNREAD_FAILED');
  return result.data.data.unread;
};

export const markNotificationRead = async (client: SessionClient, id: string, audience: InboxAudience = 'guest'): Promise<number> => {
  const result = await extendedApi(client).POST<{ updated: number }>(`${base(audience)}/${encodeURIComponent(id)}/read`);
  if (!result.data) throw new Error('NOTIFICATION_READ_FAILED');
  return result.data.data.updated;
};

export const markAllNotificationsRead = async (client: SessionClient, audience: InboxAudience = 'guest'): Promise<number> => {
  const result = await extendedApi(client).POST<{ updated: number }>(`${base(audience)}/read-all`);
  if (!result.data) throw new Error('NOTIFICATIONS_READ_ALL_FAILED');
  return result.data.data.updated;
};
