import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';

type Image = { mimeType: string; content: string };

export const setAvatar = async (client: SessionClient, image: Image): Promise<void> => {
  const { error } = await client.api.PUT('/api/guest/profile/avatar', { body: image });
  if (error) throw new Error(apiErrorCode(error));
};

export const removeAvatar = async (client: SessionClient): Promise<void> => {
  const { error } = await client.api.DELETE('/api/guest/profile/avatar');
  if (error) throw new Error(apiErrorCode(error));
};
