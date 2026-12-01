import type { ChatApi, ChatConversation } from '@mungini/hooks';
import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';

const failure = (error: unknown): Error => new Error(apiErrorCode(error));

export const adminChatApi = (client: SessionClient): ChatApi => ({
  list: async (query) => {
    const { data, error } = await client.api.GET('/api/admin/chat/conversations', { params: { query } });
    if (error || !data) throw failure(error);
    return data.data;
  },
  messages: async (id, query) => {
    const { data, error } = await client.api.GET('/api/admin/chat/conversations/{conversationId}/messages', { params: { path: { conversationId: id }, query } });
    if (error || !data) throw failure(error);
    return data.data;
  },
  send: async (id, body, image) => {
    const { data, error } = await client.api.POST('/api/admin/chat/conversations/{conversationId}/messages', { params: { path: { conversationId: id } }, body: { body, image } });
    if (error || !data) throw failure(error);
    return data.data;
  },
  markRead: async (id) => {
    await client.api.POST('/api/admin/chat/conversations/{conversationId}/read', { params: { path: { conversationId: id } } });
  },
  unread: async () => {
    const { data } = await client.api.GET('/api/admin/chat/unread');
    return data?.data.unreadConversations ?? 0;
  },
  start: async (input): Promise<ChatConversation> => {
    const { data, error } = await client.api.POST('/api/admin/chat/conversations', { body: input });
    if (error || !data) throw failure(error);
    return data.data;
  },
});

export const setChatStatus = async (client: SessionClient, id: string, status: 'OPEN' | 'CLOSED'): Promise<void> => {
  const { error } = await client.api.POST('/api/admin/chat/conversations/{conversationId}/status', { params: { path: { conversationId: id } }, body: { status } });
  if (error) throw failure(error);
};

export const assignChat = async (client: SessionClient, id: string, assigned: boolean): Promise<void> => {
  const { error } = await client.api.POST('/api/admin/chat/conversations/{conversationId}/assign', { params: { path: { conversationId: id } }, body: { assigned } });
  if (error) throw failure(error);
};

export type Recipient = { value: string; label: string };

export const searchRecipients = async (client: SessionClient, kind: 'user' | 'owner', search: string): Promise<Recipient[]> => {
  const term = search.trim() || undefined;
  if (kind === 'owner') {
    const { data } = await client.api.GET('/api/admin/owners', { params: { query: { page: 1, pageSize: 20, search: term } } });
    return (data?.data.items ?? []).map((item) => ({ value: item.id, label: item.displayName }));
  }
  const { data } = await client.api.GET('/api/admin/users', { params: { query: { page: 1, pageSize: 20, search: term } } });
  return (data?.data.items ?? []).map((item) => ({
    value: item.id,
    label: [[item.firstName, item.lastName].filter(Boolean).join(' '), item.email ?? item.phone].filter(Boolean).join(' · ') || item.id,
  }));
};
