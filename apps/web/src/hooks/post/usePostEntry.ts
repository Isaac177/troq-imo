import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { becomeOwner } from '@/services/owner/becomeOwner.api';

const OWNER_PATH = '/owner/';

export const usePostEntry = () => {
  const { i18n } = useTranslation();
  const { client, status } = useSession();
  const t = i18n.getFixedT(i18n.language, 'guestShell') as unknown as (key: string) => string;
  const started = useRef(false);
  const [failure, setFailure] = useState<string | null>(null);

  const start = useCallback(async () => {
    setFailure(null);
    const result = await becomeOwner(client);
    if (result.ok) {
      window.location.assign(OWNER_PATH);
      return;
    }
    started.current = false;
    setFailure(result.code === 'CITY_MISMATCH' ? t('postEntryCity') : t('postEntryFailed'));
  }, [client, t]);

  useEffect(() => {
    if (status !== 'authenticated' || started.current) return;
    started.current = true;
    void start();
  }, [status, start]);

  return {
    status,
    failure,
    retry: () => {
      started.current = true;
      void start();
    },
    labels: { working: t('postEntryWorking'), retry: t('postEntryRetry') },
  };
};
