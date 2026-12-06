import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { configureActivity, flushActivity, trackActivity, useSession } from '@mungini/session';

export const useActivityTracking = (deviceId: string | null) => {
  const { client } = useSession();
  const opened = useRef(false);

  useEffect(() => {
    if (!deviceId) return;
    configureActivity({ client, deviceId });
    if (!opened.current) {
      opened.current = true;
      trackActivity({ kind: 'app_open' });
    }
    return () => configureActivity(null);
  }, [client, deviceId]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next !== 'active') void flushActivity();
    });
    return () => subscription.remove();
  }, []);
};
