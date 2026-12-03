import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type {
  HostPhoto, HostPhotoUpdate, HostPhotoUpload, HostPost, HostPostAction, HostPostActionResult, HostPostCreateBody, HostPostFilters, HostPostPage, HostPostUpdateBody, HostReadiness, HostResult,
} from '@/types/host/posts';

const fail = <T>(error: unknown): HostResult<T> => ({ data: null, error: apiErrorCode(error) });

export const getReadiness = async (client: SessionClient, ownerId: string, listingId: string): Promise<HostResult<HostReadiness>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/listings/{listingId}/readiness', { params: { path: { ownerId, listingId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listDrafts = async (client: SessionClient, page: number, pageSize: number): Promise<HostResult<HostPostPage>> => {
  const response = await client.api.GET('/api/owner/post-drafts', { params: { query: { page, pageSize } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listPosts = async (client: SessionClient, ownerId: string, filters: HostPostFilters): Promise<HostResult<HostPostPage>> => {
  const query = {
    page: filters.page,
    pageSize: filters.pageSize,
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.listingType ? { listingType: filters.listingType } : {}),
    ...(filters.q ? { q: filters.q } : {}),
  };
  const response = await client.api.GET('/api/owner/owners/{ownerId}/listings', { params: { path: { ownerId }, query } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getPost = async (client: SessionClient, ownerId: string, listingId: string): Promise<HostResult<HostPost>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/listings/{listingId}', { params: { path: { ownerId, listingId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createPost = async (client: SessionClient, ownerId: string, body: HostPostCreateBody): Promise<HostResult<HostPost>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/listings', { params: { path: { ownerId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updatePost = async (client: SessionClient, ownerId: string, listingId: string, body: HostPostUpdateBody): Promise<HostResult<HostPost>> => {
  const response = await client.api.PATCH('/api/owner/owners/{ownerId}/listings/{listingId}', { params: { path: { ownerId, listingId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const runPostAction = async (client: SessionClient, ownerId: string, listingId: string, action: HostPostAction, expectedVersion: number): Promise<HostResult<HostPostActionResult>> => {
  const options = { params: { path: { ownerId, listingId } }, body: { expectedVersion } };
  const response = action === 'submit'
    ? await client.api.POST('/api/owner/owners/{ownerId}/listings/{listingId}/submit', options)
    : action === 'pause'
      ? await client.api.POST('/api/owner/owners/{ownerId}/listings/{listingId}/pause', options)
      : action === 'resume'
        ? await client.api.POST('/api/owner/owners/{ownerId}/listings/{listingId}/resume', options)
        : action === 'renew'
          ? await client.api.POST('/api/owner/owners/{ownerId}/listings/{listingId}/renew', options)
          : await client.api.POST('/api/owner/owners/{ownerId}/listings/{listingId}/remove', options);
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listPhotos = async (client: SessionClient, ownerId: string, listingId: string): Promise<HostResult<HostPhoto[]>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/listings/{listingId}/media', { params: { path: { ownerId, listingId }, query: { page: 1, pageSize: 50 } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data.items, error: null };
};

export const addPhoto = async (client: SessionClient, ownerId: string, listingId: string, body: HostPhotoUpload): Promise<HostResult<HostPhoto>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/listings/{listingId}/media', { params: { path: { ownerId, listingId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updatePhoto = async (client: SessionClient, ownerId: string, listingId: string, mediaId: string, body: HostPhotoUpdate): Promise<HostResult<HostPhoto>> => {
  const response = await client.api.PATCH('/api/owner/owners/{ownerId}/listings/{listingId}/media/{mediaId}', { params: { path: { ownerId, listingId, mediaId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const reorderPhotos = async (client: SessionClient, ownerId: string, listingId: string, mediaIds: string[], expectedVersion: number): Promise<HostResult<HostPhoto[]>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/listings/{listingId}/media/reorder', { params: { path: { ownerId, listingId } }, body: { mediaIds, expectedVersion } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const removePhoto = async (client: SessionClient, ownerId: string, listingId: string, mediaId: string, expectedVersion: number): Promise<HostResult<null>> => {
  const response = await client.api.DELETE('/api/owner/owners/{ownerId}/listings/{listingId}/media/{mediaId}', { params: { path: { ownerId, listingId, mediaId } }, body: { expectedVersion } });
  if (response.error) return fail(response.error);
  return { data: null, error: null };
};
