import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { AccountData } from '@/types/account/sections';

export const getAccount = async (client: SessionClient): Promise<AccountData | null> => {
  const { data } = await client.api.GET('/api/guest/account');
  return data?.data ?? null;
};

export const deleteAccount = async (client: SessionClient, password: string): Promise<string | null> => {
  const { error } = await client.api.POST('/api/guest/account/delete', { body: { password } });
  return error ? apiErrorCode(error) : null;
};
