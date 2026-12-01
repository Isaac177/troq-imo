import { useEffect } from 'react';
import { useSession } from '@mungini/session';
import { useDevice } from '@/hooks/device/useDevice';
import { recordDeviceView } from '@/services/device/device.api';

export const usePostView = (offerId: string) => {
  const { client } = useSession();
  const { deviceId } = useDevice();

  useEffect(() => {
    if (!deviceId) return;
    void recordDeviceView(client, deviceId, offerId).catch(() => undefined);
  }, [client, deviceId, offerId]);
};
