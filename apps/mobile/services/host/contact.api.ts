import type { components } from '@mungini/api';
import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { HostResult } from '@/types/host/posts';

export type HostContact = components['schemas']['OwnerContact'];

export const getContact = async (client: SessionClient, ownerId: string): Promise<HostResult<HostContact>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/contact', { params: { path: { ownerId } } });
  if (response.error || !response.data) return { data: null, error: apiErrorCode(response.error) };
  return { data: response.data.data, error: null };
};

export const saveContact = async (client: SessionClient, ownerId: string, input: { guestContactEmail: string; guestContactPhone: string; whatsappNumber: string | null }): Promise<HostResult<HostContact>> => {
  const response = await client.api.PATCH('/api/owner/owners/{ownerId}/contact', { params: { path: { ownerId } }, body: input });
  if (response.error || !response.data) return { data: null, error: apiErrorCode(response.error) };
  return { data: response.data.data, error: null };
};
