import { useChatUnread } from '@mungini/hooks';
import { useSession } from '@mungini/session';
import { useChatCopy } from '@/hooks/messages/useChatCopy';
import { useGuestChatApi } from '@/hooks/messages/useGuestChatApi';

export const useMessagesLink = () => {
  const api = useGuestChatApi();
  const t = useChatCopy();
  const { status, realtime } = useSession();
  const unread = useChatUnread(api, status === 'authenticated', { source: realtime, rooms: [] });
  return { count: unread.count, label: t('title') };
};
