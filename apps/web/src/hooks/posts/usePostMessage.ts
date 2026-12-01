import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { toast } from '@mungini/ui-web';
import { useChatCopy } from '@/hooks/messages/useChatCopy';
import { useGuestChatApi } from '@/hooks/messages/useGuestChatApi';
import { useRequireSignIn } from '@/hooks/posts/useRequireSignIn';

export const usePostMessage = (offerId: string) => {
  const api = useGuestChatApi();
  const chat = useChatCopy();
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guestPost') as unknown as (key: string) => string;
  const gate = useRequireSignIn('message');
  const [open, setOpen] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);

  const start = async () => {
    try {
      const conversation = await api.start({ kind: 'POST', subjectId: offerId });
      setConversationId(conversation.id);
      setOpen(true);
    } catch (failure) {
      const code = failure instanceof Error ? failure.message : '';
      toast({ title: chat(`errors.${code}`, { defaultValue: chat('startFailed') }), tone: 'danger' });
    }
  };

  return {
    open,
    conversationId,
    setOpen: (next: boolean) => {
      if (next) gate.require(() => void start());
      else setOpen(false);
    },
    labels: { open: t('messageOwner'), title: t('messageTitle'), hint: t('messageHint') },
  };
};
