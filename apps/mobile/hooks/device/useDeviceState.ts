import { useMemo } from 'react';
import { useDeviceFavorites } from '@/hooks/device/useDeviceFavorites';
import { useDeviceLink } from '@/hooks/device/useDeviceLink';
import { useActivityTracking } from '@/hooks/device/useActivityTracking';
import { useDeviceRegistration } from '@/hooks/device/useDeviceRegistration';
import type { DeviceState } from '@/types/device/device';

export const useDeviceState = (): DeviceState => {
  const deviceId = useDeviceRegistration();
  useDeviceLink(deviceId);
  useActivityTracking(deviceId);
  const { favorites, toggleFavorite } = useDeviceFavorites(deviceId);
  return useMemo(() => ({ deviceId, favorites, toggleFavorite }), [deviceId, favorites, toggleFavorite]);
};
