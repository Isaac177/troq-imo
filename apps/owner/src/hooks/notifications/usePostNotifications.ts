import { useCallback, useState } from 'react';
import { useTranslation } from '@mungini/i18n';

const onlyOfferEvents = (eventKey: string) => eventKey.startsWith('offer.');

export const usePostNotifications = () => {
  const { t } = useTranslation('notificationSettings');
  const translate = t as unknown as (key: string) => string;
  const [open, setOpen] = useState(false);
  const show = useCallback(() => setOpen(true), []);
  return {
    open,
    setOpen,
    show,
    only: onlyOfferEvents,
    labels: { title: translate('postsTitle'), hint: translate('postsHint') },
  };
};
