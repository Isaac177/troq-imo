import { useMemo } from 'react';
import { useSession } from '@mungini/session';
import { guestChatApi } from '@/services/chat/chat.api';

export const useGuestChatApi = () => {
  const { client } = useSession();
  return useMemo(() => guestChatApi(client), [client]);
};
