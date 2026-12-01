'use client';

import type { ReactNode } from 'react';
import { DeviceContext } from '@/hooks/device/DeviceContext';
import { useDeviceState } from '@/hooks/device/useDeviceState';

type Props = { children: ReactNode };

export default function DeviceProvider({ children }: Props) {
  const state = useDeviceState();
  return <DeviceContext.Provider value={state}>{children}</DeviceContext.Provider>;
}
