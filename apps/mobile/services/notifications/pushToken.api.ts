import { Platform } from 'react-native';
import Constants from 'expo-constants';
import type { SessionClient } from '@mungini/session';
import { clearPushToken, readPushToken, writePushToken } from '@/storage/pushToken';

export const registerPushToken = async (client: SessionClient, deviceId: string, token: string): Promise<void> => {
  const result = await client.api.PUT('/api/guest/push-tokens', {
    body: {
      deviceId,
      token,
      platform: Platform.OS === 'ios' ? 'IOS' : 'ANDROID',
      appVersion: Constants.expoConfig?.version,
    },
  });
  if (!result.data) throw new Error('PUSH_TOKEN_REGISTER_FAILED');
  await writePushToken(token);
};

export const removeStoredPushToken = async (client: SessionClient): Promise<void> => {
  const token = await readPushToken();
  if (!token) return;
  await client.api.DELETE('/api/guest/push-tokens', { body: { token } }).catch(() => undefined);
  await clearPushToken();
};
