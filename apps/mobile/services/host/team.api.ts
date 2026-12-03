import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { HostInvitation, HostMember } from '@/types/host/team';
import type { HostResult } from '@/types/host/posts';

export const listMembers = async (client: SessionClient, ownerId: string): Promise<HostResult<HostMember[]>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/members', { params: { path: { ownerId }, query: { page: 1, pageSize: 100 } } });
  if (response.error || !response.data) return { data: null, error: apiErrorCode(response.error) };
  return { data: response.data.data.items, error: null };
};

export const listInvitations = async (client: SessionClient, ownerId: string): Promise<HostResult<HostInvitation[]>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/invitations', { params: { path: { ownerId }, query: { page: 1, pageSize: 100 } } });
  if (response.error || !response.data) return { data: null, error: apiErrorCode(response.error) };
  return { data: response.data.data.items, error: null };
};
