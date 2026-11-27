import { useEffect, useState } from 'react';
import { hydrateSessionStore } from '@/services/session/sessionClient';

export const useSessionBoot = () => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    void hydrateSessionStore().finally(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  return ready;
};
