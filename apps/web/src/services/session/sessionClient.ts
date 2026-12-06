import { browserSessionStore, createSessionClient } from '@mungini/session';
import { apiBaseUrl } from '@/env';

export const sessionClient = createSessionClient({
  baseUrl: apiBaseUrl,
  store: browserSessionStore('mungini-web'),
  cookieApp: 'web',
});
