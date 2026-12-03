import { useCallback, useMemo } from 'react';
import { useNotificationSettingsModel } from '@mungini/hooks';
import { useTranslation } from '@mungini/i18n';
import { createPreferenceTransport, useSession } from '@mungini/session';

type Options = {
  only?: (eventKey: string) => boolean;
  withMaster?: boolean;
};

export const useNotificationSettings = ({ only, withMaster }: Options = {}) => {
  const { t } = useTranslation('notificationSettings');
  const { client } = useSession();
  const api = useMemo(() => createPreferenceTransport(client, 'owner'), [client]);
  const translate = useCallback((key: string) => (t as unknown as (key: string) => string)(key), [t]);
  return useNotificationSettingsModel({ api, translate, only, withMaster });
};
