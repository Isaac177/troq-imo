import { useEffect } from 'react';
import { useSession } from '@mungini/session';
import { useDevice } from '@/hooks/device/useDevice';
import { registerPushToken } from '@/services/notifications/pushToken.api';
import {
  ensureAndroidChannel,
  ensurePermission,
  installPushHandlers,
  openInitialNotification,
  readFcmToken,
  subscribeForeground,
  subscribeLocalTaps,
  subscribeOpened,
  subscribeTokenRefresh,
} from '@/utils/notifications/pushHandler';

installPushHandlers();

export const usePushRegistration = () => {
  const { client, status } = useSession();
  const { deviceId } = useDevice();

  useEffect(() => {
    const stops = [subscribeForeground(), subscribeOpened(), subscribeLocalTaps()];
    void openInitialNotification().catch(() => undefined);
    return () => stops.forEach((stop) => stop());
  }, []);

  useEffect(() => {
    if (status !== 'authenticated' || !deviceId) return;
    let active = true;
    const sync = async (token: string | null) => {
      if (!active || !token) return;
      await registerPushToken(client, deviceId, token).catch(() => undefined);
    };
    void (async () => {
      await ensureAndroidChannel();
      if (!(await ensurePermission())) return;
      await sync(await readFcmToken().catch(() => null));
    })();
    const stopRefresh = subscribeTokenRefresh((token) => {
      void sync(token);
    });
    return () => {
      active = false;
      stopRefresh();
    };
  }, [client, status, deviceId]);
};
