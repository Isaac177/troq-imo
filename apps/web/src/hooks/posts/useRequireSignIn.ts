import { useSession } from '@mungini/session';
import type { AuthIntentKind } from '@/types/auth/auth';
import { useAuthGate } from '@/hooks/auth/useAuthGate';

export const useRequireSignIn = (kind: AuthIntentKind = 'generic') => {
  const { status } = useSession();
  const gate = useAuthGate();

  return {
    signedIn: status === 'authenticated',
    require: (action?: () => void) => gate.require({ kind, action }),
  };
};
