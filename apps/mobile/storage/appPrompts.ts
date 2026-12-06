import * as SecureStore from 'expo-secure-store';

const key = 'mungini.appPrompts';

export type AppPromptState = {
  firstSeen: number;
  launches: number;
  ratedAt: number;
  rateAfter: number;
  updateShownFor: string;
  updateShownAt: number;
};

const empty = (): AppPromptState => ({ firstSeen: Date.now(), launches: 0, ratedAt: 0, rateAfter: 0, updateShownFor: '', updateShownAt: 0 });

export const readAppPrompts = async (): Promise<AppPromptState> => {
  try {
    const raw = await SecureStore.getItemAsync(key);
    return raw ? { ...empty(), ...(JSON.parse(raw) as Partial<AppPromptState>) } : empty();
  } catch {
    return empty();
  }
};

export const writeAppPrompts = async (state: AppPromptState): Promise<void> => {
  try {
    await SecureStore.setItemAsync(key, JSON.stringify(state));
  } catch {
    return;
  }
};
