import * as SecureStore from 'expo-secure-store';

const key = 'mungini.device';
const pattern = /^dev-[0-9a-f]{32}$/;

export const readDeviceId = async (): Promise<string | null> => {
  try {
    const value = await SecureStore.getItemAsync(key);
    return value && pattern.test(value) ? value : null;
  } catch {
    return null;
  }
};

export const writeDeviceId = (deviceId: string): void => {
  void SecureStore.setItemAsync(key, deviceId).catch(() => undefined);
};
