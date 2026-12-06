import { createApiClient } from '@mungini/api';
import type { TokenStore } from './tokenStore';
import type { TokenPair } from './types';

type Client = ReturnType<typeof createApiClient>;

export type CookieApp = 'web' | 'owner' | 'admin';

export type SessionClient = {
  api: Client;
  store: TokenStore;
  login: (identifier: string, password: string) => Promise<string | null>;
  refresh: () => Promise<string | null>;
  storeTokens: (tokens: TokenPair) => void;
  hasSession: () => boolean;
  clear: () => void;
  city: () => string | null;
  setCity: (city: string | null) => void;
  realtimeUrl: () => Promise<string | null>;
};

const REFRESH_AFTER_MS = 10 * 60 * 1000;

const decodeExpiry = (token: string): number | null => {
  const payload = token.split('.')[1];
  if (!payload) return null;
  try {
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = JSON.parse(atob(normalized)) as { exp?: number };
    return typeof decoded.exp === 'number' ? decoded.exp : null;
  } catch {
    return null;
  }
};

const expiring = (token: string) => {
  const expiry = decodeExpiry(token);
  return expiry !== null && expiry - 30 < Math.floor(Date.now() / 1000);
};

export const createSessionClient = (options: { baseUrl: string; store: TokenStore; cookieApp?: CookieApp }): SessionClient => {
  const { store, cookieApp } = options;
  const baseUrl = options.baseUrl.replace(/\/$/, '');
  let refreshing: Promise<string | null> | null = null;

  const api = createApiClient({ baseUrl, ...(cookieApp ? { credentials: 'include' as const } : {}) });

  const hasSession = () => {
    const current = store.read();
    return cookieApp ? Boolean(current.signedInAt) : Boolean(current.accessToken);
  };

  const needsRefresh = () => {
    const current = store.read();
    if (cookieApp) return Boolean(current.signedInAt) && Date.now() - (current.signedInAt ?? 0) > REFRESH_AFTER_MS;
    return Boolean(current.accessToken) && expiring(current.accessToken);
  };

  const refresh = (): Promise<string | null> => {
    if (refreshing) return refreshing;
    const current = store.read();
    if (!cookieApp && !current.refreshToken) return Promise.resolve(null);
    if (cookieApp && !current.signedInAt) return Promise.resolve(null);
    refreshing = (async () => {
      let response: Response;
      try {
        response = await fetch(`${baseUrl}/api/public/auth/refresh`, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'x-city': current.city ?? 'GOMA',
            ...(cookieApp ? { 'x-auth-app': cookieApp } : {}),
          },
          credentials: cookieApp ? 'include' : 'same-origin',
          body: JSON.stringify(cookieApp ? {} : { refreshToken: current.refreshToken }),
        });
      } catch {
        return null;
      }
      if (!response.ok) {
        if (response.status === 400 || response.status === 401 || response.status === 403) store.clear();
        return null;
      }
      if (cookieApp) {
        store.markSignedIn?.(Date.now());
        return 'cookie';
      }
      const body = (await response.json().catch(() => ({}))) as { data?: TokenPair };
      if (!body.data?.accessToken || !body.data.refreshToken) {
        store.clear();
        return null;
      }
      store.writeTokens(body.data);
      return body.data.accessToken;
    })().finally(() => {
      refreshing = null;
    });
    return refreshing;
  };

  api.use({
    async onRequest({ request }) {
      if (needsRefresh()) await refresh();
      const current = store.read();
      if (cookieApp) request.headers.set('x-auth-app', cookieApp);
      else if (current.accessToken) request.headers.set('authorization', `Bearer ${current.accessToken}`);
      if (current.city) request.headers.set('x-city', current.city);
      return request;
    },
    async onResponse({ request, response }) {
      if (response.status !== 401 || request.method !== 'GET') return undefined;
      const token = await refresh();
      if (!token) return undefined;
      const retry = new Request(request, { headers: new Headers(request.headers) });
      if (!cookieApp) retry.headers.set('authorization', `Bearer ${token}`);
      return fetch(retry);
    },
  });

  const storeTokens = (tokens: TokenPair) => {
    if (cookieApp) store.markSignedIn?.(Date.now());
    else store.writeTokens(tokens);
  };

  return {
    api,
    store,
    refresh,
    hasSession,
    city: () => store.read().city,
    setCity: (city) => store.writeCity(city),
    storeTokens,
    clear: () => store.clear(),
    async realtimeUrl() {
      if (!hasSession()) return null;
      if (needsRefresh() && !(await refresh())) return null;
      const origin = baseUrl.replace(/^http/, 'ws');
      const city = encodeURIComponent(store.read().city ?? 'GOMA');
      if (cookieApp) return `${origin}/api/realtime?app=${cookieApp}&city=${city}`;
      const token = store.read().accessToken;
      if (!token) return null;
      return `${origin}/api/realtime?token=${encodeURIComponent(token)}&city=${city}`;
    },
    async login(identifier, password) {
      const { data, error } = await api.POST('/api/public/auth/login', {
        body: { identifier, password },
      });
      if (error || !data) return error?.error.code ?? 'INTERNAL_ERROR';
      storeTokens(data.data);
      return null;
    },
  };
};
