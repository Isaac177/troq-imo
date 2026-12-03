import { extendedApi } from './apiExtensions';
import type { SessionClient } from './client';

export type PreferenceAudience = 'guest' | 'owner' | 'admin';

export type PreferenceRow = {
  eventKey: string;
  inApp: boolean;
  push: boolean;
  email: boolean;
};

export type PreferenceTransport = {
  list: () => Promise<PreferenceRow[]>;
  save: (preference: PreferenceRow) => Promise<void>;
};

export const createPreferenceTransport = (client: SessionClient, audience: PreferenceAudience): PreferenceTransport => {
  const path = `/api/${audience}/notification-preferences`;
  return {
    list: async () => {
      const response = await extendedApi(client).GET<{ items: PreferenceRow[] }>(path);
      if (response.error || !response.data) throw new Error('preferences');
      return response.data.data.items;
    },
    save: async (preference) => {
      const response = await extendedApi(client).PUT<PreferenceRow>(path, { body: preference });
      if (response.error || !response.data) throw new Error('preferences');
    },
  };
};
