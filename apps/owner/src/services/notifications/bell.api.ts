import type { NotificationApi, NotificationItem } from '@mungini/hooks';
import type { SessionClient } from '@mungini/session';

const failure = () => new Error('NOTIFICATIONS_FAILED');

export const bellNotificationApi = (client: SessionClient, locale: () => string): NotificationApi => ({
  feed: async (limit) => {
    const [list, count] = await Promise.all([
      client.api.GET('/api/owner/notifications', { params: { query: { page: 1, pageSize: limit, locale: locale(), unreadOnly: false } } }),
      client.api.GET('/api/owner/notifications/unread-count'),
    ]);
    if (!list.data || !count.data) throw failure();
    const items: NotificationItem[] = list.data.data.items.map((item) => ({
      id: item.id,
      title: item.title,
      body: item.body,
      deepLink: item.deepLink,
      read: item.read,
      createdAt: item.createdAt,
      priority: item.priority,
    }));
    return { items, unread: count.data.data.unread };
  },
  markRead: async (id) => {
    const response = await client.api.POST('/api/owner/notifications/{id}/read', { params: { path: { id } } });
    if (!response.data) throw failure();
  },
  markAllRead: async () => {
    const response = await client.api.POST('/api/owner/notifications/read-all');
    if (!response.data) throw failure();
  },
});
