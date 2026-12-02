import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';

export const useAppHeader = () => {
  const { session, client, reload } = useSession();
  const { t } = useTranslation('common');
  const { t: tAuth } = useTranslation('auth');
  const user = session?.user;
  const name = [user?.firstName, user?.lastName].filter((part) => Boolean(part)).join(' ');
  const displayName = name || user?.email || user?.phone || '';

  const signOut = () => {
    void client.api
      .POST('/api/guest/session/logout')
      .catch(() => undefined)
      .then(async () => {
        client.clear();
        await reload();
      });
  };

  return {
    appName: t('appName'),
    signedInAs: t('signedInAs'),
    displayName,
    userLine: `${t('signedInAs')} ${displayName}`,
    signOutLabel: tAuth('signOut'),
    signOut,
  };
};
