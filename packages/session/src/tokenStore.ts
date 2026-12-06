export type StoredTokens = {
  accessToken: string;
  refreshToken: string;
};

export type StoredState = StoredTokens & {
  city: string | null;
  signedInAt?: number | null;
};

export type TokenStore = {
  read: () => StoredState;
  writeTokens: (tokens: StoredTokens) => void;
  writeCity: (city: string | null) => void;
  markSignedIn?: (at: number | null) => void;
  clear: () => void;
};

const LEGACY_PREFIXES = ['mungini-web', 'mungini-owner', 'mungini-admin'];

const empty: StoredState = { accessToken: '', refreshToken: '', city: null, signedInAt: null };

const safe = (action: () => void) => {
  try {
    action();
  } catch {
    return;
  }
};

export const browserSessionStore = (prefix: string): TokenStore => {
  const cityKey = `${prefix}:city`;
  const signedInKey = `${prefix}:signedInAt`;

  safe(() => {
    for (const legacy of LEGACY_PREFIXES) {
      localStorage.removeItem(`${legacy}:accessToken`);
      localStorage.removeItem(`${legacy}:refreshToken`);
    }
  });

  const read = (): StoredState => {
    try {
      const signedIn = Number(localStorage.getItem(signedInKey));
      return {
        accessToken: '',
        refreshToken: '',
        city: localStorage.getItem(cityKey),
        signedInAt: Number.isFinite(signedIn) && signedIn > 0 ? signedIn : null,
      };
    } catch {
      return empty;
    }
  };

  return {
    read,
    writeTokens: () => undefined,
    writeCity: (city) =>
      safe(() => {
        if (city) localStorage.setItem(cityKey, city);
        else localStorage.removeItem(cityKey);
      }),
    markSignedIn: (at) =>
      safe(() => {
        if (at) localStorage.setItem(signedInKey, String(at));
        else localStorage.removeItem(signedInKey);
      }),
    clear: () =>
      safe(() => {
        localStorage.removeItem(signedInKey);
        localStorage.removeItem(cityKey);
      }),
  };
};
