import type { SessionClient } from '@mungini/session';

export const fetchSuggestions = async (client: SessionClient, q: string) => {
  const result = await client.api.GET('/api/public/listings/suggest', { params: { query: { q } } });
  if (!result.data) throw new Error('SUGGEST_LOAD_FAILED');
  return result.data.data;
};
