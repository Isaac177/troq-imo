import * as SecureStore from 'expo-secure-store';
import type { StoredTokens, TokenStore } from '@mungini/session';

export type PersistentTokenStore = TokenStore & {
  hydrate: () => Promise<void>;
};

type StoredState = StoredTokens & { city: string | null };

const emptyState = (): StoredState => ({ accessToken: '', refreshToken: '', city: null });

const readItem = async (key: string) => {
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
};

const writeItem = (key: string, value: string | null) => {
  void Promise.resolve()
    .then(() => (value === null ? SecureStore.deleteItemAsync(key) : SecureStore.setItemAsync(key, value)))
    .catch(() => undefined);
};

export const createPersistentTokenStore = (prefix: string): PersistentTokenStore => {
  const accessKey = `${prefix}.accessToken`;
  const refreshKey = `${prefix}.refreshToken`;
  const cityKey = `${prefix}.city`;
  let state = emptyState();
  let hydration: Promise<void> | null = null;

  const hydrate = () => {
    if (!hydration) {
      hydration = Promise.all([readItem(accessKey), readItem(refreshKey), readItem(cityKey)]).then(
        ([accessToken, refreshToken, city]) => {
          state = {
            accessToken: accessToken ?? state.accessToken,
            refreshToken: refreshToken ?? state.refreshToken,
            city: city ?? state.city,
          };
        },
      );
    }
    return hydration;
  };

  return {
    read: () => state,
    hydrate,
    writeTokens: (tokens) => {
      state = { ...state, accessToken: tokens.accessToken, refreshToken: tokens.refreshToken };
      writeItem(accessKey, tokens.accessToken);
      writeItem(refreshKey, tokens.refreshToken);
    },
    writeCity: (city) => {
      state = { ...state, city };
      writeItem(cityKey, city);
    },
    clear: () => {
      state = emptyState();
      writeItem(accessKey, null);
      writeItem(refreshKey, null);
      writeItem(cityKey, null);
    },
  };
};
