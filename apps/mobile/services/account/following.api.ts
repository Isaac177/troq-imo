import type { SessionClient } from '@mungini/session';
import type { FollowedSeller } from '@/types/account/sections';

export const followingPageSize = 10;

export const listFollowing = async (client: SessionClient, page: number): Promise<{ items: FollowedSeller[]; total: number; page: number; pageSize: number }> => {
  const { data, error } = await client.api.GET('/api/guest/sellers/following', { params: { query: { page, pageSize: followingPageSize } } });
  if (error || !data) throw new Error('FOLLOWING_LOAD_FAILED');
  return { ...data.data, page };
};
