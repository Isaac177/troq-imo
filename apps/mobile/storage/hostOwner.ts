import * as SecureStore from 'expo-secure-store';

const key = 'mungini.hostOwner';

export const readHostOwner = async (): Promise<string | null> => {
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
};

export const writeHostOwner = (ownerId: string): void => {
  void SecureStore.setItemAsync(key, ownerId).catch(() => undefined);
};
