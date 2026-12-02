import type { SessionClient } from '@mungini/session';

export const listLanguagesPublic = async (client: SessionClient): Promise<string[]> => {
  const response = await client.api.GET('/api/public/languages');
  return response.data?.data ?? [];
};
