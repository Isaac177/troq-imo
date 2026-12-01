import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import type { AuthGate, AuthIntent, AuthIntentKind } from '@/types/auth/auth';
import { useAuthCopy } from '@/hooks/auth/useAuthCopy';
import { useAuthFlow } from '@/hooks/auth/useAuthFlow';
import { currentLocation, safeReturnTo } from '@/utils/auth/returnTo';

export const useAuthGateState = () => {
  const router = useRouter();
  const { status } = useSession();
  const t = useAuthCopy();
  const [isOpen, setIsOpen] = useState(false);
  const [kind, setKind] = useState<AuthIntentKind>('generic');
  const flow = useAuthFlow(isOpen);
  const openRef = useRef(false);
  const pending = useRef<(() => void) | null>(null);
  const returnTo = useRef('/');
  const statusRef = useRef(status);
  const flowRef = useRef(flow);
  const copyRef = useRef(t);
  statusRef.current = status;
  flowRef.current = flow;
  copyRef.current = t;

  const open = useCallback((intent: AuthIntent = {}) => {
    if (statusRef.current === 'authenticated') {
      intent.action?.();
      return;
    }
    pending.current = intent.action ?? null;
    returnTo.current = safeReturnTo(intent.returnTo ?? currentLocation());
    setKind(intent.kind ?? 'generic');
    if (intent.tab) flowRef.current.draft.setTab(intent.tab);
    flowRef.current.clearErrors();
    openRef.current = true;
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    openRef.current = false;
    pending.current = null;
    setIsOpen(false);
  }, []);

  const complete = useCallback(() => {
    if (!openRef.current) return;
    openRef.current = false;
    setIsOpen(false);
    const action = pending.current;
    pending.current = null;
    const target = returnTo.current;
    flowRef.current.register.reset();
    toast({ title: copyRef.current('success.welcome'), tone: 'success' });
    if (action) window.setTimeout(action, 0);
    if (target !== currentLocation()) router.push(target);
  }, [router]);

  const require = useCallback(
    (intent?: AuthIntent) => {
      if (statusRef.current === 'authenticated') {
        intent?.action?.();
        return true;
      }
      open(intent);
      return false;
    },
    [open],
  );

  useEffect(() => {
    if (isOpen && status === 'authenticated') complete();
  }, [isOpen, status, complete]);

  const gate = useMemo<AuthGate>(
    () => ({ open, close, require, complete, isOpen, kind }),
    [open, close, require, complete, isOpen, kind],
  );

  return { gate, flow };
};
