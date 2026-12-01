import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@mungini/session';
import type { AuthTab } from '@/types/auth/auth';
import { useAuthFlowContext } from '@/hooks/auth/useAuthFlowContext';
import { safeReturnTo } from '@/utils/auth/returnTo';

export const useAuthPage = (tab: AuthTab, returnTo: string | undefined) => {
  const router = useRouter();
  const { status } = useSession();
  const { draft, register } = useAuthFlowContext();
  const target = safeReturnTo(returnTo);
  const { setTab, ready } = draft;

  useEffect(() => {
    if (ready) setTab(tab);
  }, [ready, setTab, tab]);

  useEffect(() => {
    if (status === 'authenticated') router.replace(target);
  }, [status, router, target]);

  return {
    authenticated: status === 'authenticated',
    onSuccess: () => {
      register.reset();
      router.replace(target);
    },
  };
};
