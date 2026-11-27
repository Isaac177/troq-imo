import { createSessionClient } from '@mungini/session';
import { apiBaseUrl } from '@/env';
import { createPersistentTokenStore } from '@/storage/secureTokenStore';

const tokenStore = createPersistentTokenStore('mungini');

export const sessionClient = createSessionClient({ baseUrl: apiBaseUrl, store: tokenStore });

export const hydrateSessionStore = () => tokenStore.hydrate();
