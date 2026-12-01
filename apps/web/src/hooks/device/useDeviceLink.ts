import { useEffect } from 'react';
import { useSession } from '@mungini/session';
import { linkDevice } from '@/services/device/device.api';

export const useDeviceLink = (deviceId: string | null) => {
  const { client, status } = useSession();

  useEffect(() => {
    if (!deviceId || status !== 'authenticated') return;
    void linkDevice(client, deviceId).catch(() => undefined);
  }, [client, deviceId, status]);
};
