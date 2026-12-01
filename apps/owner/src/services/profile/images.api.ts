import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';

type Image = { mimeType: string; content: string };

const check = (error: unknown) => {
  if (error) throw new Error(apiErrorCode(error));
};

export const setAvatar = async (client: SessionClient, image: Image) => check((await client.api.PUT('/api/guest/profile/avatar', { body: image })).error);

export const removeAvatar = async (client: SessionClient) => check((await client.api.DELETE('/api/guest/profile/avatar')).error);

export const setLogo = async (client: SessionClient, ownerId: string, image: Image) =>
  check((await client.api.PUT('/api/owner/owners/{ownerId}/logo', { params: { path: { ownerId } }, body: image })).error);

export const removeLogo = async (client: SessionClient, ownerId: string) =>
  check((await client.api.DELETE('/api/owner/owners/{ownerId}/logo', { params: { path: { ownerId } } })).error);
