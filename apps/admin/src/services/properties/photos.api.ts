import type { components } from '@mungini/api';
import type { SessionClient } from '@mungini/session';

export type PropertyPhoto = components['schemas']['PropertyMediaView'] & { url: string | null };

export const mediaUrl = async (client: SessionClient, mediaId: string): Promise<string | null> => {
  try {
    const response = await client.api.GET('/api/admin/media/{mediaId}/content', { params: { path: { mediaId } } });
    return response.data?.data.url ?? null;
  } catch {
    return null;
  }
};

export const listPropertyPhotos = async (client: SessionClient, propertyId: string): Promise<PropertyPhoto[] | null> => {
  const response = await client.api.GET('/api/admin/properties/{propertyId}/media', { params: { path: { propertyId } } });
  if (response.error || !response.data) return null;
  const ready = response.data.data.filter((item) => item.status === 'READY').sort((left, right) => left.sortOrder - right.sortOrder);
  return Promise.all(ready.map(async (item) => ({ ...item, url: await mediaUrl(client, item.id) })));
};
