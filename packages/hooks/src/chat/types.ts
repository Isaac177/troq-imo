export type ChatSide = 'USER' | 'OWNER' | 'STAFF';

export type ChatKind = 'POST' | 'RESERVATION' | 'SUPPORT' | 'DIRECT';

export type ChatConversation = {
  id: string;
  recordNumber: string;
  kind: string;
  status: string;
  subjectType?: string | null;
  subjectId?: string | null;
  subjectTitleEn?: string | null;
  subjectTitleFr?: string | null;
  userId?: string | null;
  userName?: string | null;
  ownerId?: string | null;
  ownerName?: string | null;
  assignedStaffId?: string | null;
  blockedSide?: string | null;
  lastBody?: string | null;
  lastAt: string;
  lastSide?: string | null;
  unreadCount: number;
  peerReadAt?: string | null;
  createdAt: string;
  userAvatarUrl?: string | null;
  ownerLogoUrl?: string | null;
};

export type ChatMessage = {
  id: string;
  senderSide: string;
  senderName?: string | null;
  body: string;
  kind: string;
  createdAt: string;
  senderAvatarUrl?: string | null;
  imageUrl?: string | null;
};

export type ChatImageUpload = { mimeType: string; content: string };

export type ChatPage<T> = { items: T[]; total: number; page: number; pageSize: number };

export type ChatListQuery = {
  kind?: string;
  status?: string;
  unread?: boolean;
  search?: string;
  page?: number;
  pageSize?: number;
};

export type ChatStartInput = {
  kind: string;
  subjectId?: string;
  userId?: string;
  ownerId?: string;
  body?: string;
};

export type ChatApi = {
  list: (query: ChatListQuery) => Promise<ChatPage<ChatConversation>>;
  messages: (id: string, query: { afterId?: string; page?: number; pageSize?: number }) => Promise<{ conversation: ChatConversation; messages: ChatPage<ChatMessage> }>;
  send: (id: string, body: string, image?: ChatImageUpload) => Promise<ChatMessage>;
  markRead: (id: string) => Promise<void>;
  unread: () => Promise<number>;
  start: (input: ChatStartInput) => Promise<ChatConversation>;
  block?: (id: string) => Promise<void>;
  unblock?: (id: string) => Promise<void>;
  report?: (id: string, input: { reasonCode: string; note?: string }) => Promise<void>;
};
