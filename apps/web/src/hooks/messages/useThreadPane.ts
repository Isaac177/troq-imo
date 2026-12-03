import { useEffect, useMemo } from 'react';
import { useChatSafety, useChatThread, type ChatMessage } from '@mungini/hooks';
import { buildChatSafetyLabels, toast, type ChatBubbleModel, type ChatThreadLabels } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { formatChatDay, formatTime } from '@mungini/utils';
import { useChatCopy } from '@/hooks/messages/useChatCopy';
import { useGuestChatApi } from '@/hooks/messages/useGuestChatApi';
import { cityTimeZone } from '@/utils/posts/dates';

export const useThreadPane = (conversationId: string | null, onActivity?: () => void) => {
  const api = useGuestChatApi();
  const t = useChatCopy();
  const { city, realtime } = useSession();
  const thread = useChatThread(api, conversationId, 'USER', onActivity, realtime);
  const zone = cityTimeZone(city);
  const safety = useChatSafety(api, thread.conversation, 'USER', thread.reload);
  const { reported, dismissReported } = safety;

  useEffect(() => {
    if (!reported) return;
    toast({ title: t('safety.reported'), tone: 'success' });
    dismissReported();
  }, [reported, dismissReported, t]);

  const dayLabels = useMemo(() => ({ today: t('today'), yesterday: t('yesterday') }), [t]);

  const bubbles = useMemo<ChatBubbleModel[]>(
    () =>
      thread.messages.map((message: ChatMessage) => ({
        id: message.id,
        mine: message.senderSide === 'USER',
        system: message.kind === 'SYSTEM',
        avatarUrl: message.senderAvatarUrl,
        imageUrl: message.imageUrl,
        support: message.senderSide === 'STAFF',
        name: message.senderSide === 'STAFF' ? t('support') : message.senderName,
        body: message.body,
        time: formatTime(message.createdAt, zone),
        day: formatChatDay(message.createdAt, zone, dayLabels),
      })),
    [thread.messages, zone, t, dayLabels],
  );

  const labels: ChatThreadLabels = {
    placeholder: t('placeholder'),
    send: t('send'),
    earlier: t('earlier'),
    empty: t('noMessages'),
    closed: t('closed'),
    error: thread.error && thread.error !== 'load' ? t(`errors.${thread.error}`, { defaultValue: t('errors.generic') }) : t('threadError'),
    retry: t('retry'),
    attach: t('attachImage'),
    removeImage: t('removeImage'),
    imageFailed: t('imageFailed'),
    blockedByYou: t('safety.blockedByYou'),
    blockedByOther: t('safety.blockedByOther'),
  };

  const blocked = safety.blockedByMe ? ('me' as const) : safety.blockedByOther ? ('other' as const) : null;

  return { thread, bubbles, labels, safety, safetyLabels: buildChatSafetyLabels(t), blocked, closed: thread.conversation?.status === 'CLOSED' };
};
