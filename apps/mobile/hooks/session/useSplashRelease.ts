import { useEffect } from 'react';
import { hideAsync, preventAutoHideAsync } from 'expo-splash-screen';

void preventAutoHideAsync().catch(() => undefined);

export const useSplashRelease = (ready: boolean) => {
  useEffect(() => {
    if (ready) void hideAsync().catch(() => undefined);
  }, [ready]);
};
