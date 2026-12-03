export type ConversationRowModel = {
  id: string;
  title: string;
  subtitle: string;
  preview: string;
  time: string;
  unread: number;
  closed: boolean;
  avatarUrl: string | null | undefined;
};

export type ChatBubbleModel = {
  kind: 'message';
  id: string;
  mine: boolean;
  system: boolean;
  name: string | null | undefined;
  body: string;
  time: string;
  imageUrl: string | null | undefined;
  status: 'sent' | 'read' | null;
};

export type ChatDayModel = {
  kind: 'day';
  id: string;
  label: string;
};

export type ChatItem = ChatBubbleModel | ChatDayModel;
