import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { useRequireSignIn } from '@/hooks/posts/useRequireSignIn';
import { sendOfferMessage } from '@/services/guest/offerActions.api';

export const usePostMessage = (offerId: string) => {
  const { client } = useSession();
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guestPost') as unknown as (key: string) => string;
  const posts = i18n.getFixedT(i18n.language, 'guestPosts') as unknown as (key: string) => string;
  const gate = useRequireSignIn('message');
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const send = async () => {
    setBusy(true);
    try {
      if (await sendOfferMessage(client, offerId, message.trim())) {
        setMessage('');
        setOpen(false);
        toast({ title: posts('messageSent'), tone: 'success' });
      } else toast({ title: t('actionFailed'), tone: 'danger' });
    } catch {
      toast({ title: t('actionFailed'), tone: 'danger' });
    } finally {
      setBusy(false);
    }
  };

  return {
    open,
    setOpen: (next: boolean) => {
      if (next) gate.require(() => setOpen(true));
      else setOpen(false);
    },
    message,
    setMessage,
    busy,
    send,
    canSend: message.trim().length > 0,
    labels: { open: t('messageOwner'), title: t('messageTitle'), hint: t('messageHint'), placeholder: posts('messagePlaceholder'), send: posts('sendMessage') },
  };
};
