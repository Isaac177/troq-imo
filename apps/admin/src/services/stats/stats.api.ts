import type { SessionClient } from '@mungini/session';
import type { Choice } from '@mungini/analytics';

export const listOwnerChoices = async (client: SessionClient): Promise<Choice[]> => {
  const response = await client.api.GET('/api/admin/owners', { params: { query: { page: 1, pageSize: 100 } } });
  return (response.data?.data.items ?? []).map((item) => ({ id: item.id, nameEn: item.displayName, nameFr: item.displayName }));
};

export const listPropertyChoices = async (client: SessionClient, ownerId: string): Promise<Choice[]> => {
  const response = await client.api.GET('/api/admin/properties', { params: { query: { ownerId, page: 1, pageSize: 100 } } });
  return (response.data?.data.items ?? []).map((item) => ({ id: item.id, nameEn: item.nameEn, nameFr: item.nameFr }));
};
