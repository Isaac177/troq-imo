import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { useRequireSignIn } from '@/hooks/posts/useRequireSignIn';
import { revealSellerContact } from '@/services/sellers/follow.api';
import { groupPhone, telHref, whatsappHref } from '@/utils/posts/phone';

type Copy = (key: string, options?: Record<string, string>) => string;

export const useSellerReveal = (ownerId: string, mask: string | null | undefined, name: string) => {
  const { client } = useSession();
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guestSeller') as unknown as Copy;
  const post = i18n.getFixedT(i18n.language, 'guestPost') as unknown as Copy;
  const gate = useRequireSignIn('reveal');
  const [number, setNumber] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    try {
      const value = await revealSellerContact(client, ownerId);
      if (value) setNumber(value);
      else toast({ title: post('actionFailed'), tone: 'danger' });
    } catch {
      toast({ title: post('actionFailed'), tone: 'danger' });
    } finally {
      setBusy(false);
    }
  };

  return {
    available: Boolean(mask) || Boolean(number),
    revealed: number !== '',
    busy,
    reveal: () => {
      gate.require(() => void run());
    },
    display: groupPhone(number || mask || ''),
    callHref: number ? telHref(number) : '',
    chatHref: number ? whatsappHref(number, t('whatsappGreeting', { name })) : '',
    labels: { reveal: post('revealNumber'), call: post('callOwner'), chat: post('whatsappChat') },
  };
};
