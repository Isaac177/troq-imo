import type { components } from '@mungini/api';
import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { RequestResult } from '@/types/settings/settings';

type Contact = components['schemas']['OwnerContact'];

export const getOwnerContact = async (client: SessionClient, ownerId: string): Promise<RequestResult<Contact>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/contact', { params: { path: { ownerId } } });
  if (response.error || !response.data) return { data: null, error: apiErrorCode(response.error) };
  return { data: response.data.data, error: null };
};

export const updateOwnerContact = async (client: SessionClient, ownerId: string, input: { guestContactEmail: string; guestContactPhone: string; whatsappNumber: string | null }): Promise<RequestResult<Contact>> => {
  const response = await client.api.PATCH('/api/owner/owners/{ownerId}/contact', { params: { path: { ownerId } }, body: input });
  if (response.error || !response.data) return { data: null, error: apiErrorCode(response.error) };
  return { data: response.data.data, error: null };
};
