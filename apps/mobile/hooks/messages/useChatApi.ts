import { useMemo } from 'react';
import { useSession } from '@mungini/session';
import { guestChatApi } from '@/services/chat/chat.api';
import { ownerChatApi } from '@/services/chat/ownerChat.api';
import { rememberOwnMessage } from '@/utils/chat/ownMessages';

export type ChatMode = 'guest' | 'host';

export const useChatApi = (mode: ChatMode = 'guest', ownerId: string | null = null) => {
  const { client } = useSession();
  return useMemo(() => {
    const api = mode === 'host' && ownerId ? ownerChatApi(client, ownerId) : guestChatApi(client);
    return {
      ...api,
      send: async (...args: Parameters<typeof api.send>) => {
        const message = await api.send(...args);
        rememberOwnMessage(message.id);
        return message;
      },
    };
  }, [client, mode, ownerId]);
};
