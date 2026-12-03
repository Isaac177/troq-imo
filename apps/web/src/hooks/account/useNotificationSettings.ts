import { useCallback, useMemo } from 'react';
import { useNotificationSettingsModel } from '@mungini/hooks';
import { useTranslation } from '@mungini/i18n';
import { createPreferenceTransport, useSession } from '@mungini/session';

export const useNotificationSettings = () => {
  const { i18n } = useTranslation();
  const { client } = useSession();
  const api = useMemo(() => createPreferenceTransport(client, 'guest'), [client]);
  const translate = useCallback((key: string) => (i18n.getFixedT(i18n.language, 'notificationSettings') as unknown as (key: string) => string)(key), [i18n, i18n.language]);
  return useNotificationSettingsModel({ api, translate });
};
