import * as SecureStore from 'expo-secure-store';

export type ThemePreference = 'light' | 'dark';

const key = 'mungini.theme';

export const readThemePreference = async (): Promise<ThemePreference | null> => {
  try {
    const value = await SecureStore.getItemAsync(key);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
};

export const writeThemePreference = (value: ThemePreference): void => {
  void SecureStore.setItemAsync(key, value).catch(() => undefined);
};
