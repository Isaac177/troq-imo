import { useCallback, useEffect, useState } from 'react';

export const useCountdown = () => {
  const [deadline, setDeadline] = useState(0);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!deadline) {
      setSeconds(0);
      return;
    }
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(left);
      if (left === 0) setDeadline(0);
    };
    tick();
    const timer = window.setInterval(tick, 500);
    return () => window.clearInterval(timer);
  }, [deadline]);

  const startUntil = useCallback((timestamp: number) => setDeadline(timestamp), []);
  const start = useCallback((durationMs: number) => setDeadline(Date.now() + durationMs), []);

  return { seconds, start, startUntil };
};
