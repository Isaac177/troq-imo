import { useEffect, useRef } from 'react';
import { useSession } from '@mungini/session';
import type { AuthIntentKind } from '@/types/auth/auth';
import { useAuthCopy } from '@/hooks/auth/useAuthCopy';
import { useAuthGate } from '@/hooks/auth/useAuthGate';

export const useSignInPrompt = (kind: AuthIntentKind, auto: boolean) => {
  const { status } = useSession();
  const gate = useAuthGate();
  const t = useAuthCopy();
  const asked = useRef(false);
  const { open } = gate;

  useEffect(() => {
    if (!auto || asked.current || status !== 'anonymous') return;
    asked.current = true;
    open({ kind });
  }, [auto, status, kind, open]);

  return {
    title: t('title'),
    message: t(`reasons.${kind}`),
    signIn: t('tabs.login'),
    register: t('tabs.register'),
    openLogin: () => open({ kind, tab: 'login' }),
    openRegister: () => open({ kind, tab: 'register' }),
  };
};
