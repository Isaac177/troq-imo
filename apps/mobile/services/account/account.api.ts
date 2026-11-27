import type { SessionClient } from '@mungini/session';
import type { ProfileInput } from '@/types/account/account';

export const getLanguages = async (client: SessionClient): Promise<string[]> => {
  const result = await client.api.GET('/api/public/languages');
  if (result.error || !result.data) throw new Error('LANGUAGES_LOAD_FAILED');
  return result.data.data;
};

export const updateProfile = async (client: SessionClient, body: ProfileInput): Promise<void> => {
  const result = await client.api.PATCH('/api/guest/profile', { body });
  if (result.error || !result.data) throw new Error('PROFILE_UPDATE_FAILED');
};
