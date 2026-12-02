import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type {
  KindAvailability, OfferReadiness, Post, PostAction, PostActionResult, PostCreateBody, PostFilters, PostPage, PostPhoto, PostPhotoUpdate, PostPhotoUpload, PostUpdateBody, RequestResult,
} from '@/types/posts/posts';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const getKindAvailability = async (client: SessionClient, ownerId: string, propertyId: string): Promise<RequestResult<KindAvailability[]>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/listings/kind-availability', { params: { path: { ownerId }, query: { propertyId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getReadiness = async (client: SessionClient, ownerId: string, offerId: string): Promise<RequestResult<OfferReadiness>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/listings/{listingId}/readiness', { params: { path: { ownerId, listingId: offerId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listPostDrafts = async (client: SessionClient, page: number, pageSize: number): Promise<RequestResult<PostPage>> => {
  const response = await client.api.GET('/api/owner/post-drafts', { params: { query: { page, pageSize } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listPosts = async (client: SessionClient, ownerId: string, filters: PostFilters): Promise<RequestResult<PostPage>> => {
  const query = {
    page: filters.page,
    pageSize: filters.pageSize,
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.listingType ? { listingType: filters.listingType } : {}),
    ...(filters.q ? { q: filters.q } : {}),
    ...(filters.propertyId ? { propertyId: filters.propertyId } : {}),
  };
  const response = await client.api.GET('/api/owner/owners/{ownerId}/listings', { params: { path: { ownerId }, query } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getAd = async (client: SessionClient, ownerId: string, offerId: string): Promise<RequestResult<Post>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/listings/{listingId}', { params: { path: { ownerId, listingId: offerId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getOffer = async (client: SessionClient, offerId: string): Promise<RequestResult<Post>> => {
  const response = await client.api.GET('/api/owner/listings/{listingId}', { params: { path: { listingId: offerId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createAd = async (client: SessionClient, ownerId: string, body: PostCreateBody): Promise<RequestResult<Post>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/listings', { params: { path: { ownerId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateAd = async (client: SessionClient, ownerId: string, offerId: string, body: PostUpdateBody): Promise<RequestResult<Post>> => {
  const response = await client.api.PATCH('/api/owner/owners/{ownerId}/listings/{listingId}', { params: { path: { ownerId, listingId: offerId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const runPostAction = async (client: SessionClient, ownerId: string, offerId: string, action: PostAction, expectedVersion: number): Promise<RequestResult<PostActionResult>> => {
  const options = { params: { path: { ownerId, listingId: offerId } }, body: { expectedVersion } };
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

export const listPostPhotos = async (client: SessionClient, ownerId: string, offerId: string): Promise<RequestResult<PostPhoto[]>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/listings/{listingId}/media', {
    params: { path: { ownerId, listingId: offerId }, query: { page: 1, pageSize: 50 } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data.items, error: null };
};

export const addPostPhoto = async (client: SessionClient, ownerId: string, offerId: string, body: PostPhotoUpload): Promise<RequestResult<PostPhoto>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/listings/{listingId}/media', { params: { path: { ownerId, listingId: offerId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updatePostPhoto = async (client: SessionClient, ownerId: string, offerId: string, mediaId: string, body: PostPhotoUpdate): Promise<RequestResult<PostPhoto>> => {
  const response = await client.api.PATCH('/api/owner/owners/{ownerId}/listings/{listingId}/media/{mediaId}', { params: { path: { ownerId, listingId: offerId, mediaId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const reorderPostPhotos = async (client: SessionClient, ownerId: string, offerId: string, mediaIds: string[], expectedVersion: number): Promise<RequestResult<PostPhoto[]>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/listings/{listingId}/media/reorder', {
    params: { path: { ownerId, listingId: offerId } },
    body: { mediaIds, expectedVersion },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const removePostPhoto = async (client: SessionClient, ownerId: string, offerId: string, mediaId: string, expectedVersion: number): Promise<RequestResult<null>> => {
  const response = await client.api.DELETE('/api/owner/owners/{ownerId}/listings/{listingId}/media/{mediaId}', {
    params: { path: { ownerId, listingId: offerId, mediaId } },
    body: { expectedVersion },
  });
  if (response.error) return fail(response.error);
  return { data: null, error: null };
};

export const attachPropertyPhotos = async (client: SessionClient, ownerId: string, offerId: string, propertyMediaIds: string[]): Promise<RequestResult<PostPhoto[]>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/listings/{listingId}/media/from-property', {
    params: { path: { ownerId, listingId: offerId } },
    body: { propertyMediaIds },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
