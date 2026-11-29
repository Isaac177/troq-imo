import type { SessionClient } from '@mungini/session';

export const propertyMediaUrl = async (client: SessionClient, mediaId: string): Promise<string | null> => {
  try {
    const response = await client.api.GET('/api/owner/media/{mediaId}/content', { params: { path: { mediaId } } });
    return response.data?.data.url ?? null;
  } catch {
    return null;
  }
};
