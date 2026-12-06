import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { trackActivity, useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { useRequireSignIn } from '@/hooks/posts/useRequireSignIn';
import { revealWhatsapp } from '@/services/guest/offerActions.api';
import { groupPhone, telHref, whatsappHref } from '@/utils/posts/phone';

export const usePostReveal = (offerId: string, mask: string | null | undefined, title: string) => {
  const { client } = useSession();
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guestPost') as unknown as (key: string, options?: Record<string, string>) => string;
  const gate = useRequireSignIn('reveal');
  const [number, setNumber] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    try {
      const value = await revealWhatsapp(client, offerId);
      if (value) {
        setNumber(value);
        trackActivity({ kind: 'contact_reveal', screen: 'post', targetType: 'listing', targetId: offerId });
      } else toast({ title: t('actionFailed'), tone: 'danger' });
    } catch {
      toast({ title: t('actionFailed'), tone: 'danger' });
    } finally {
      setBusy(false);
    }
  };

  const reveal = () => {
    gate.require(() => void run());
  };

  return {
    available: Boolean(mask) || Boolean(number),
    revealed: number !== '',
    busy,
    reveal,
    display: groupPhone(number || mask || ''),
    callHref: number ? telHref(number) : '',
    chatHref: number ? whatsappHref(number, t('whatsappGreeting', { title })) : '',
    labels: { reveal: t('revealNumber'), call: t('callOwner'), chat: t('whatsappChat') },
  };
};
