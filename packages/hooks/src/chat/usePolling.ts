import { useEffect, useRef } from 'react';

type VisibilityTarget = {
  visibilityState: string;
  addEventListener: (type: string, listener: () => void) => void;
  removeEventListener: (type: string, listener: () => void) => void;
};

const visibilityTarget = (): VisibilityTarget | null => (globalThis as { document?: VisibilityTarget }).document ?? null;

export const usePolling = (task: () => void | Promise<void>, intervalMs: number, enabled: boolean) => {
  const latest = useRef(task);
  latest.current = task;

  useEffect(() => {
    if (!enabled) return;
    const target = visibilityTarget();
    const run = () => {
      if (target?.visibilityState === 'hidden') return;
      void latest.current();
    };
    const timer = setInterval(run, intervalMs);
    const onVisible = () => {
      if (target?.visibilityState === 'visible') run();
    };
    target?.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      target?.removeEventListener('visibilitychange', onVisible);
    };
  }, [intervalMs, enabled]);
};
