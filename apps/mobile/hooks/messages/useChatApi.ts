import { useMemo } from 'react';
import { useSession } from '@mungini/session';
import { guestChatApi } from '@/services/chat/chat.api';
import { ownerChatApi } from '@/services/chat/ownerChat.api';

export type ChatMode = 'guest' | 'host';

export const useChatApi = (mode: ChatMode = 'guest', ownerId: string | null = null) => {
  const { client } = useSession();
  return useMemo(() => (mode === 'host' && ownerId ? ownerChatApi(client, ownerId) : guestChatApi(client)), [client, mode, ownerId]);
};
