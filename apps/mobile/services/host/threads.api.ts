import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { components } from '@mungini/api';
import type { HostResult } from '@/types/host/posts';

export type PostThread = components['schemas']['OfferThreadView'];
export type PostThreadMessages = components['schemas']['OfferThreadMessages'];
export type PostMessage = PostThreadMessages['messages']['items'][number];

const fail = <T>(error: unknown): HostResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listPostThreads = async (client: SessionClient, ownerId: string, listingId: string, page: number, pageSize: number): Promise<HostResult<{ items: PostThread[]; total: number }>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/listings/{listingId}/threads', { params: { path: { ownerId, listingId }, query: { page, pageSize } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: { items: response.data.data.items, total: response.data.data.total }, error: null };
};

export const getPostThread = async (client: SessionClient, ownerId: string, listingId: string, threadId: string): Promise<HostResult<PostThreadMessages>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/listings/{listingId}/threads/{threadId}', { params: { path: { ownerId, listingId, threadId }, query: { page: 1, pageSize: 50 } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const sendPostMessage = async (client: SessionClient, ownerId: string, listingId: string, threadId: string, body: string): Promise<HostResult<PostMessage>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/listings/{listingId}/threads/{threadId}/messages', { params: { path: { ownerId, listingId, threadId } }, body: { body } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
