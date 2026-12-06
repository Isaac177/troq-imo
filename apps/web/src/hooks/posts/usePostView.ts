import { useEffect } from 'react';
import { trackActivity, useSession } from '@mungini/session';
import { useDevice } from '@/hooks/device/useDevice';
import { recordDeviceView } from '@/services/device/device.api';

export const usePostView = (offerId: string) => {
  const { client } = useSession();
  const { deviceId } = useDevice();

  useEffect(() => {
    if (!deviceId) return;
    void recordDeviceView(client, deviceId, offerId).catch(() => undefined);
    trackActivity({ kind: 'listing_view', screen: 'post', targetType: 'listing', targetId: offerId });
  }, [client, deviceId, offerId]);
};
