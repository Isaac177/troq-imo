export type ChatBubbleModel = {
  id: string;
  mine: boolean;
  system: boolean;
  avatarUrl?: string | null;
  support?: boolean;
  name?: string | null;
  body: string;
  time: string;
};

export type ChatListItem = {
  id: string;
  title: string;
  subtitle: string;
  preview: string;
  time: string;
  unread: number;
  closed: boolean;
  badge?: string;
  avatarUrl?: string | null;
  support?: boolean;
};

export type ChatThreadLabels = {
  placeholder: string;
  send: string;
  earlier: string;
  empty: string;
  closed: string;
  error: string;
  retry: string;
};
