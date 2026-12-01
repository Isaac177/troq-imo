export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  deepLink?: string | null;
  read: boolean;
  createdAt: string;
  priority?: string | null;
};

export type NotificationFeed = { items: NotificationItem[]; unread: number };

export type NotificationApi = {
  feed: (limit: number) => Promise<NotificationFeed>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
};

export type NotificationRow = {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
};
