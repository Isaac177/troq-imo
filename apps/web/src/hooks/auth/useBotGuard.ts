import { useCallback, useEffect, useRef, useState, type SyntheticEvent } from 'react';
import type { BotVerdict } from '@/types/auth/auth';
import { clearFailures, lockedUntil, looksAutomated, recordFailure } from '@/utils/auth/botGuard';
import { useCountdown } from '@/hooks/auth/useCountdown';

export const useBotGuard = (resetKey: string) => {
  const [honeypot, setHoneypot] = useState('');
  const shownAt = useRef(Date.now());
  const signals = useRef(0);
  const lock = useCountdown();
  const startLock = lock.startUntil;

  useEffect(() => {
    shownAt.current = Date.now();
    signals.current = 0;
    setHoneypot('');
  }, [resetKey]);

  useEffect(() => {
    const until = lockedUntil();
    if (until) startLock(until);
  }, [startLock]);

  const trust = useCallback((event: SyntheticEvent) => {
    if (event.nativeEvent.isTrusted) signals.current += 1;
  }, []);

  const verify = useCallback((): BotVerdict => {
    if (lockedUntil()) return 'locked';
    if (looksAutomated({ honeypot, shownAt: shownAt.current, signals: signals.current })) {
      const until = recordFailure();
      if (until) startLock(until);
      return 'bot';
    }
    return 'ok';
  }, [honeypot, startLock]);

  const fail = useCallback(() => {
    const until = recordFailure();
    if (until) startLock(until);
  }, [startLock]);

  const succeed = useCallback(() => clearFailures(), []);

  return { honeypot, setHoneypot, trust, verify, fail, succeed, lockedSeconds: lock.seconds };
};

export type BotGuard = ReturnType<typeof useBotGuard>;
