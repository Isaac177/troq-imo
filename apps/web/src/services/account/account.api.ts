import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { AccountData, FollowedSeller } from '@/types/account/account';

export const getAccount = async (client: SessionClient): Promise<AccountData | null> => {
  const { data } = await client.api.GET('/api/guest/account');
  return data?.data ?? null;
};

export const deleteAccount = async (client: SessionClient, password: string): Promise<string | null> => {
  const { error } = await client.api.POST('/api/guest/account/delete', { body: { password } });
  return error ? apiErrorCode(error) : null;
};

export const listFollowing = async (client: SessionClient, page: number, pageSize: number): Promise<{ items: FollowedSeller[]; total: number; pageSize: number }> => {
  const { data, error } = await client.api.GET('/api/guest/sellers/following', { params: { query: { page, pageSize } } });
  if (error || !data) throw new Error('FOLLOWING_LOAD_FAILED');
  return data.data;
};
