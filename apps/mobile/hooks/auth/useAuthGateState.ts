import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSession } from '@mungini/session';
import { haptic } from '@mungini/ui-native';
import type { AuthGate, AuthIntent, AuthIntentKind } from '@/types/auth/auth';
import { useAuthFlow } from '@/hooks/auth/useAuthFlow';

export const useAuthGateState = () => {
  const { status } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [kind, setKind] = useState<AuthIntentKind>('generic');
  const flow = useAuthFlow(isOpen);
  const openRef = useRef(false);
  const pending = useRef<(() => void) | null>(null);
  const statusRef = useRef(status);
  const flowRef = useRef(flow);
  statusRef.current = status;
  flowRef.current = flow;

  const open = useCallback((intent: AuthIntent = {}) => {
    if (statusRef.current === 'authenticated') {
      intent.action?.();
      return;
    }
    pending.current = intent.action ?? null;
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
    flowRef.current.register.reset();
    void haptic.confirm();
    if (action) setTimeout(action, 0);
  }, []);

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

  const gate = useMemo<AuthGate>(() => ({ open, close, require, complete, isOpen, kind }), [open, close, require, complete, isOpen, kind]);

  return { gate, flow };
};
