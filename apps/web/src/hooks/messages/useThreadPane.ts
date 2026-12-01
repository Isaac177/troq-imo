import { useMemo } from 'react';
import { useChatThread, type ChatMessage } from '@mungini/hooks';
import type { ChatBubbleModel, ChatThreadLabels } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { formatDateTime } from '@mungini/utils';
import { useChatCopy } from '@/hooks/messages/useChatCopy';
import { useGuestChatApi } from '@/hooks/messages/useGuestChatApi';
import { cityTimeZone } from '@/utils/posts/dates';

export const useThreadPane = (conversationId: string | null, onActivity?: () => void) => {
  const api = useGuestChatApi();
  const t = useChatCopy();
  const { city, realtime } = useSession();
  const thread = useChatThread(api, conversationId, 'USER', onActivity, realtime);
  const zone = cityTimeZone(city);

  const bubbles = useMemo<ChatBubbleModel[]>(
    () =>
      thread.messages.map((message: ChatMessage) => ({
        id: message.id,
        mine: message.senderSide === 'USER',
        system: message.kind === 'SYSTEM',
        avatarUrl: message.senderAvatarUrl,
        support: message.senderSide === 'STAFF',
        name: message.senderSide === 'STAFF' ? t('support') : message.senderName,
        body: message.body,
        time: formatDateTime(message.createdAt, zone),
      })),
    [thread.messages, zone, t],
  );

  const labels: ChatThreadLabels = {
    placeholder: t('placeholder'),
    send: t('send'),
    earlier: t('earlier'),
    empty: t('noMessages'),
    closed: t('closed'),
    error: thread.error && thread.error !== 'load' ? t(`errors.${thread.error}`, { defaultValue: t('errors.generic') }) : t('threadError'),
    retry: t('retry'),
  };

  return { thread, bubbles, labels, closed: thread.conversation?.status === 'CLOSED' };
};
