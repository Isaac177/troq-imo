import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { ModerationSetting, RequestResult } from '@/types/moderationSettings/moderationSettings';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listModerationSettings = async (client: SessionClient): Promise<RequestResult<ModerationSetting[]>> => {
  const response = await client.api.GET('/api/admin/moderation/settings');
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateModerationSetting = async (client: SessionClient, key: string, value: number): Promise<RequestResult<ModerationSetting>> => {
  const response = await client.api.PUT('/api/admin/moderation/settings/{key}', { params: { path: { key } }, body: { value } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
