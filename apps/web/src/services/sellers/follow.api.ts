import type { SessionClient } from '@mungini/session';
import type { FollowState } from '@/types/sellers/seller';

export const getFollow = async (client: SessionClient, ownerId: string): Promise<FollowState | null> => {
  const { data } = await client.api.GET('/api/guest/sellers/{ownerId}/follow', { params: { path: { ownerId } } });
  return data?.data ?? null;
};

export const setFollow = async (client: SessionClient, ownerId: string, follow: boolean): Promise<FollowState | null> => {
  const init = { params: { path: { ownerId } } };
  const result = follow
    ? await client.api.PUT('/api/guest/sellers/{ownerId}/follow', init)
    : await client.api.DELETE('/api/guest/sellers/{ownerId}/follow', init);
  return result.data?.data ?? null;
};

export const revealSellerContact = async (client: SessionClient, ownerId: string): Promise<string | null> => {
  const response = await client.api.POST('/api/guest/sellers/{ownerId}/contact', { params: { path: { ownerId } } });
  return response.data?.data.whatsappNumber ?? null;
};
