import { useState } from 'react';
import { Linking } from 'react-native';
import { useTranslation } from '@mungini/i18n';
import { trackActivity, useSession } from '@mungini/session';
import { useAuthGate } from '@/hooks/auth/useAuthGate';
import { revealWhatsapp } from '@/services/post/post.api';
import { groupPhone, telHref, whatsappHref } from '@/utils/post/phone';

export const usePostReveal = (listingId: string, mask: string | null, title: string) => {
  const { client } = useSession();
  const { t } = useTranslation('guestPost');
  const gate = useAuthGate();
  const [number, setNumber] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const run = async () => {
    setBusy(true);
    setFailed(false);
    try {
      const value = await revealWhatsapp(client, listingId);
      if (value) {
        setNumber(value);
        trackActivity({ kind: 'contact_reveal', screen: 'post', targetType: 'listing', targetId: listingId });
      } else setFailed(true);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return {
    available: Boolean(mask) || number !== '',
    revealed: number !== '',
    busy,
    error: failed ? t('actionFailed') : null,
    reveal: () => gate.require({ kind: 'reveal', action: () => void run() }),
    call: () => void Linking.openURL(telHref(number)),
    chat: () => void Linking.openURL(whatsappHref(number, t('whatsappGreeting', { title }))),
    display: groupPhone(number || mask || ''),
    labels: { reveal: t('revealNumber'), call: t('callOwner'), chat: t('whatsappChat') },
  };
};

export type PostRevealView = ReturnType<typeof usePostReveal>;
