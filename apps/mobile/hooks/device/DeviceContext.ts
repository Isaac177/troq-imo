import { createContext } from 'react';
import type { DeviceState } from '@/types/device/device';

export const DeviceContext = createContext<DeviceState>({ deviceId: null, favorites: new Set(), toggleFavorite: async () => undefined });
