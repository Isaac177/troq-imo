import type { ChatApi, ChatConversation } from '@mungini/hooks';
import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';

const failure = (error: unknown): Error => new Error(apiErrorCode(error));

export const guestChatApi = (client: SessionClient): ChatApi => ({
  list: async (query) => {
    const { data, error } = await client.api.GET('/api/guest/chat/conversations', { params: { query } });
    if (error || !data) throw failure(error);
    return data.data;
  },
  messages: async (id, query) => {
    const { data, error } = await client.api.GET('/api/guest/chat/conversations/{conversationId}/messages', { params: { path: { conversationId: id }, query } });
    if (error || !data) throw failure(error);
    return data.data;
  },
  send: async (id, body, image) => {
    const { data, error } = await client.api.POST('/api/guest/chat/conversations/{conversationId}/messages', { params: { path: { conversationId: id } }, body: { body, image } });
    if (error || !data) throw failure(error);
    return data.data;
  },
  markRead: async (id) => {
    await client.api.POST('/api/guest/chat/conversations/{conversationId}/read', { params: { path: { conversationId: id } } });
  },
  unread: async () => {
    const { data } = await client.api.GET('/api/guest/chat/unread');
    return data?.data.unreadConversations ?? 0;
  },
  start: async (input): Promise<ChatConversation> => {
    const { data, error } = await client.api.POST('/api/guest/chat/conversations', { body: input });
    if (error || !data) throw failure(error);
    return data.data;
  },
  block: async (id) => {
    const { error } = await client.api.POST('/api/guest/chat/conversations/{conversationId}/block', { params: { path: { conversationId: id } } });
    if (error) throw failure(error);
  },
  unblock: async (id) => {
    const { error } = await client.api.POST('/api/guest/chat/conversations/{conversationId}/unblock', { params: { path: { conversationId: id } } });
    if (error) throw failure(error);
  },
  report: async (id, input) => {
    const { error } = await client.api.POST('/api/guest/chat/conversations/{conversationId}/report', { params: { path: { conversationId: id } }, body: { reasonCode: input.reasonCode, note: input.note } });
    if (error) throw failure(error);
  },
});
