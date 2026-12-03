import type { ReactNode } from 'react';
import { DeviceContext } from '@/hooks/device/DeviceContext';
import { useDeviceState } from '@/hooks/device/useDeviceState';

export default function DeviceProvider({ children }: { children: ReactNode }) {
  const device = useDeviceState();
  return <DeviceContext.Provider value={device}>{children}</DeviceContext.Provider>;
}
