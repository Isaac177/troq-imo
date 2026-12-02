import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { PostMessage, PostThreadMessages, PostThreadPage, RequestResult } from '@/types/posts/posts';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listPostThreads = async (client: SessionClient, ownerId: string, offerId: string, page: number, pageSize: number): Promise<RequestResult<PostThreadPage>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/listings/{listingId}/threads', {
    params: { path: { ownerId, listingId: offerId }, query: { page, pageSize } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getPostThread = async (client: SessionClient, ownerId: string, offerId: string, threadId: string, page: number, pageSize: number): Promise<RequestResult<PostThreadMessages>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/listings/{listingId}/threads/{threadId}', {
    params: { path: { ownerId, listingId: offerId, threadId }, query: { page, pageSize } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const sendPostMessage = async (client: SessionClient, ownerId: string, offerId: string, threadId: string, body: string): Promise<RequestResult<PostMessage>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/listings/{listingId}/threads/{threadId}/messages', {
    params: { path: { ownerId, listingId: offerId, threadId } },
    body: { body },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
