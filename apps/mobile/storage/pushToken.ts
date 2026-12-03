import * as SecureStore from 'expo-secure-store';

const key = 'mungini.pushToken';

export const readPushToken = async (): Promise<string | null> => {
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
};

export const writePushToken = async (token: string): Promise<void> => {
  await SecureStore.setItemAsync(key, token).catch(() => undefined);
};

export const clearPushToken = async (): Promise<void> => {
  await SecureStore.deleteItemAsync(key).catch(() => undefined);
};
