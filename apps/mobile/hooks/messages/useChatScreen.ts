import { useEffect, useMemo, useState } from 'react';
import { BackHandler } from 'react-native';
import { useChatThread, type ChatMessage } from '@mungini/hooks';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatChatDay, formatTime } from '@mungini/utils';
import { useCities } from '@/hooks/cities/useCities';
import { useOwnerContext } from '@/hooks/host/useOwnerContext';
import { useChatApi } from '@/hooks/messages/useChatApi';
import { useChatCopy } from '@/hooks/messages/useChatCopy';
import { useChatImage } from '@/hooks/messages/useChatImage';
import { useChatImageViewer } from '@/hooks/messages/useChatImageViewer';
import { useSendSound } from '@/hooks/messages/useSendSound';
import type { ChatItem } from '@/types/messages/messages';

const defaultTimeZone = 'Africa/Lubumbashi';
const maxLength = 2000;

export const useChatScreen = (conversationId: string, onClose: () => void, hostMode = false) => {
  const host = useOwnerContext();
  const api = useChatApi(hostMode ? 'host' : 'guest', host.ownerId);
  const mySide = hostMode ? 'OWNER' : 'USER';
  const t = useChatCopy();
  const { t: tCommon } = useTranslation('common');
  const { i18n } = useTranslation();
  const { client, city, realtime } = useSession();
  const { cities } = useCities(client);
  const thread = useChatThread(api, conversationId, mySide, undefined, realtime);
  const [draft, setDraft] = useState('');
  const attachment = useChatImage();
  const viewer = useChatImageViewer(thread.messages);
  const playSent = useSendSound();

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose]);

  const zone = cities.find((item) => item.code === city)?.timezone ?? defaultTimeZone;
  const french = i18n.language.startsWith('fr');

  const dayLabels = useMemo(() => ({ today: t('today'), yesterday: t('yesterday') }), [t]);
  const conversation = thread.conversation;

  const bubbles = useMemo<ChatItem[]>(() => {
    const ordered = thread.messages;
    const peerRead = conversation?.peerReadAt ? Date.parse(conversation.peerReadAt) : null;
    const peerReadAt = peerRead !== null && !Number.isNaN(peerRead) ? peerRead : null;
    const items: ChatItem[] = [];
    ordered.forEach((message: ChatMessage, index) => {
      const label = formatChatDay(message.createdAt, zone, dayLabels);
      const previous = ordered[index - 1];
      if (!previous || formatChatDay(previous.createdAt, zone, dayLabels) !== label) {
        items.push({ kind: 'day', id: `day-${message.id}`, label });
      }
      const mine = message.senderSide === mySide;
      const name = message.senderSide === 'STAFF' ? t('support') : message.senderName;
      items.push({
        kind: 'message',
        id: message.id,
        mine,
        system: message.kind === 'SYSTEM',
        name,
        body: message.body,
        time: formatTime(message.createdAt, zone),
        imageUrl: message.imageUrl,
        status: mine ? (peerReadAt !== null && Date.parse(message.createdAt) <= peerReadAt ? 'read' : 'sent') : null,
      });
    });
    return items.reverse();
  }, [thread.messages, conversation?.peerReadAt, zone, t, dayLabels, mySide]);

  const support = conversation?.kind === 'SUPPORT' || conversation?.kind === 'DIRECT';
  const subject = french ? conversation?.subjectTitleFr : conversation?.subjectTitleEn;
  const trimmed = draft.trim();
  const closed = conversation?.status === 'CLOSED';
  const blocked = Boolean(conversation?.blockedSide);

  const send = async () => {
    const image = attachment.image;
    if ((!trimmed && !image) || thread.sending) return;
    const sent = await thread.send(trimmed, image ? { mimeType: image.mimeType, content: image.content } : undefined);
    if (!sent) return;
    setDraft('');
    attachment.clear();
    playSent();
  };

  const failure = thread.error && thread.error !== 'load' ? t(`errors.${thread.error}`, { defaultValue: t('errors.generic') }) : null;

  return {
    state: thread.error === 'load' ? ('error' as const) : conversation ? ('ready' as const) : ('loading' as const),
    bubbles,
    title: support ? t('support') : (hostMode ? conversation?.userName : conversation?.ownerName) || t('title'),
    subtitle: support ? '' : subject ?? '',
    avatarUrl: support ? null : hostMode ? conversation?.userAvatarUrl : conversation?.ownerLogoUrl,
    draft,
    setDraft,
    maxLength,
    canSend: (trimmed.length > 0 || attachment.image !== null) && !thread.sending,
    attachment,
    viewer,
    sending: thread.sending,
    send: () => void send(),
    earlier: () => {
      if (thread.hasEarlier) void thread.earlier();
    },
    retry: () => void thread.reload(),
    closed,
    blocked,
    failure,
    labels: {
      back: tCommon('back'),
      placeholder: t('placeholder'),
      send: t('send'),
      attach: t('attachImage'),
      removeImage: t('removeImage'),
      imageFailed: t('imageFailed'),
      empty: t('noMessages'),
      closed: t('closed'),
      blocked: t('errors.CHAT_BLOCKED'),
      error: t('threadError'),
      retry: t('retry'),
      sent: t('messageSent'),
      read: t('messageRead'),
      openImage: t('openImage'),
      close: tCommon('close'),
    },
  };
};

export type ChatScreenView = ReturnType<typeof useChatScreen>;
