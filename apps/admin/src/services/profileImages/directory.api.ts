import type { SessionClient } from '@mungini/session';
import { extendedApi } from '@mungini/session';

export type ProfileImageDirectory = { owners: Record<string, string>; users: Record<string, string> };

export const fetchProfileImages = async (client: SessionClient, ownerIds: string[], userIds: string[]): Promise<ProfileImageDirectory | null> => {
  const query = { ...(ownerIds.length > 0 ? { ownerIds: ownerIds.join(',') } : {}), ...(userIds.length > 0 ? { userIds: userIds.join(',') } : {}) };
  const response = await extendedApi(client).GET<ProfileImageDirectory>('/api/admin/profile-images', { params: { query } });
  if (response.error || !response.data) return null;
  return response.data.data;
};
