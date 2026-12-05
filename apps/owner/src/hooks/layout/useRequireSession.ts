import { useEffect } from 'react';
import { useSession } from '@mungini/session';

const MAIN_LOGIN = '/login?returnTo=';

export const useRequireSession = () => {
  const { status } = useSession();

  useEffect(() => {
    if (status !== 'anonymous') return;
    window.location.replace(`${MAIN_LOGIN}${encodeURIComponent(import.meta.env.BASE_URL)}`);
  }, [status]);

  return { ready: status === 'authenticated' };
};
