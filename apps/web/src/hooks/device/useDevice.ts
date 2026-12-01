import { useContext } from 'react';
import { DeviceContext } from '@/hooks/device/DeviceContext';

export const useDevice = () => useContext(DeviceContext);
