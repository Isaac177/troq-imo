import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { reportOffer, revealWhatsapp, sendOfferMessage } from '@/services/guest/offerActions.api';

const REASONS = ['SPAM', 'FRAUD', 'WRONG_CATEGORY', 'SOLD', 'OFFENSIVE', 'OTHER'];

export const usePostContact = (offerId: string) => {
  const { client, status } = useSession();
  const { t } = useTranslation('guestPosts');
  const translate = t as unknown as (key: string) => string;
  const [whatsapp, setWhatsapp] = useState('');
  const [message, setMessage] = useState('');
  const [reason, setReason] = useState('SPAM');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const run = async (action: () => Promise<boolean>, success: string) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (await action()) setNotice(success);
      else setError(translate('error'));
    } catch {
      setError(translate('error'));
    } finally {
      setBusy(false);
    }
  };

  return {
    signedIn: status === 'authenticated', whatsapp, message, setMessage, reason, setReason, note, setNote, busy, notice, error,
    reveal: () => run(async () => {
      const number = await revealWhatsapp(client, offerId);
      if (number) setWhatsapp(number);
      return Boolean(number);
    }, ''),
    send: () => run(async () => {
      const sent = await sendOfferMessage(client, offerId, message.trim());
      if (sent) setMessage('');
      return sent;
    }, translate('messageSent')),
    report: () => run(() => reportOffer(client, offerId, reason, note), translate('reportSent')),
    reasonOptions: REASONS.map((code) => ({ value: code, label: translate(`reasons.${code}`) })),
    labels: {
      title: translate('contactTitle'), signInPrompt: translate('signInToContact'), signIn: translate('signIn'), showWhatsapp: translate('showWhatsapp'),
      whatsapp: translate('whatsappLabel'), message: translate('messageLabel'), placeholder: translate('messagePlaceholder'), send: translate('sendMessage'),
      reportTitle: translate('reportTitle'), reason: translate('reportReason'), note: translate('reportNote'), reportSend: translate('reportSend'),
    },
  };
};
