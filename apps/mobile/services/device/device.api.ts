import { Platform } from 'react-native';
import type { SessionClient } from '@mungini/session';

type RegisterInput = { deviceId?: string; locale: string; timezone?: string };

export const registerDevice = async (client: SessionClient, input: RegisterInput) => {
  const result = await client.api.POST('/api/public/devices', {
    body: { ...input, platform: Platform.OS === 'ios' ? 'ios' : 'android', deviceKind: 'MOBILE' },
  });
  if (!result.data) throw new Error('DEVICE_REGISTER_FAILED');
  return result.data.data;
};

export const saveDevicePreferences = async (client: SessionClient, deviceId: string, preferences: Record<string, string>) => {
  const result = await client.api.PUT('/api/public/devices/{deviceId}/preferences', { params: { path: { deviceId } }, body: { preferences: preferences as never } });
  if (!result.data) throw new Error('DEVICE_PREFERENCES_FAILED');
};

export const listDeviceFavorites = async (client: SessionClient, deviceId: string, page: number, pageSize: number) => {
  const result = await client.api.GET('/api/public/devices/{deviceId}/favorites', { params: { path: { deviceId }, query: { page, pageSize } } });
  if (!result.data) throw new Error('DEVICE_FAVORITES_FAILED');
  return result.data.data;
};

export const listDeviceViews = async (client: SessionClient, deviceId: string, page: number, pageSize: number) => {
  const result = await client.api.GET('/api/public/devices/{deviceId}/watched', { params: { path: { deviceId }, query: { page, pageSize } } });
  if (!result.data) throw new Error('DEVICE_VIEWS_FAILED');
  return result.data.data;
};

export const addDeviceFavorite = async (client: SessionClient, deviceId: string, offerId: string) => {
  const result = await client.api.PUT('/api/public/devices/{deviceId}/favorites/{offerId}', { params: { path: { deviceId, offerId } } });
  if (!result.data) throw new Error('DEVICE_FAVORITE_ADD_FAILED');
};

export const removeDeviceFavorite = async (client: SessionClient, deviceId: string, offerId: string) => {
  const result = await client.api.DELETE('/api/public/devices/{deviceId}/favorites/{offerId}', { params: { path: { deviceId, offerId } } });
  if (!result.data) throw new Error('DEVICE_FAVORITE_REMOVE_FAILED');
};

export const recordDeviceView = async (client: SessionClient, deviceId: string, offerId: string) => {
  await client.api.POST('/api/public/devices/{deviceId}/views/{offerId}', { params: { path: { deviceId, offerId } } });
};

export const linkDevice = async (client: SessionClient, deviceId: string) => {
  await client.api.POST('/api/guest/devices/{deviceId}/link', { params: { path: { deviceId } } });
};
