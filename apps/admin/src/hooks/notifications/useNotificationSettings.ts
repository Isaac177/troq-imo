import { useCallback, useMemo, useState } from 'react';
import { useNotificationSettingsModel } from '@mungini/hooks';
import { useTranslation } from '@mungini/i18n';
import { createPreferenceTransport, useSession } from '@mungini/session';

export const useNotificationSettings = () => {
  const { t } = useTranslation('notificationSettings');
  const { client } = useSession();
  const api = useMemo(() => createPreferenceTransport(client, 'admin'), [client]);
  const translate = useCallback((key: string) => (t as unknown as (key: string) => string)(key), [t]);
  const model = useNotificationSettingsModel({ api, translate });
  const [open, setOpen] = useState(false);
  const show = useCallback(() => setOpen(true), []);
  return { ...model, open, setOpen, show };
};
