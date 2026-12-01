import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { useRequireSignIn } from '@/hooks/posts/useRequireSignIn';
import { reportOffer } from '@/services/guest/offerActions.api';

const REASONS = ['SPAM', 'FRAUD', 'WRONG_CATEGORY', 'SOLD', 'OFFENSIVE', 'OTHER'];

export const usePostReport = (offerId: string) => {
  const { client } = useSession();
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guestPost') as unknown as (key: string) => string;
  const posts = i18n.getFixedT(i18n.language, 'guestPosts') as unknown as (key: string) => string;
  const gate = useRequireSignIn('report');
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('SPAM');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const send = async () => {
    setBusy(true);
    try {
      if (await reportOffer(client, offerId, reason, note)) {
        setNote('');
        setOpen(false);
        toast({ title: posts('reportSent'), tone: 'success' });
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
    reason,
    setReason,
    note,
    setNote,
    busy,
    send,
    options: REASONS.map((code) => ({ value: code, label: posts(`reasons.${code}`) })),
    labels: { open: t('report'), title: t('reportTitle'), reason: posts('reportReason'), note: posts('reportNote'), send: posts('reportSend') },
  };
};
