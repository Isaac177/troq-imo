import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type {
  KindAvailability, OfferReadiness, Post, PostAction, PostActionResult, PostCreateBody, PostFilters, PostPage, PostPhoto, PostPhotoUpdate, PostPhotoUpload, PostUpdateBody, RequestResult,
} from '@/types/posts/posts';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const getKindAvailability = async (client: SessionClient, ownerId: string, propertyId: string): Promise<RequestResult<KindAvailability[]>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/offers/kind-availability', { params: { path: { ownerId }, query: { propertyId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getReadiness = async (client: SessionClient, ownerId: string, offerId: string): Promise<RequestResult<OfferReadiness>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/offers/{offerId}/readiness', { params: { path: { ownerId, offerId } } });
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
    ...(filters.offerKind ? { offerKind: filters.offerKind } : {}),
    ...(filters.q ? { q: filters.q } : {}),
    ...(filters.propertyId ? { propertyId: filters.propertyId } : {}),
  };
  const response = await client.api.GET('/api/owner/owners/{ownerId}/offers', { params: { path: { ownerId }, query } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getAd = async (client: SessionClient, ownerId: string, offerId: string): Promise<RequestResult<Post>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/offers/{offerId}', { params: { path: { ownerId, offerId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getOffer = async (client: SessionClient, offerId: string): Promise<RequestResult<Post>> => {
  const response = await client.api.GET('/api/owner/offers/{offerId}', { params: { path: { offerId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createAd = async (client: SessionClient, ownerId: string, body: PostCreateBody): Promise<RequestResult<Post>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/offers', { params: { path: { ownerId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateAd = async (client: SessionClient, ownerId: string, offerId: string, body: PostUpdateBody): Promise<RequestResult<Post>> => {
  const response = await client.api.PATCH('/api/owner/owners/{ownerId}/offers/{offerId}', { params: { path: { ownerId, offerId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const runPostAction = async (client: SessionClient, ownerId: string, offerId: string, action: PostAction, expectedVersion: number): Promise<RequestResult<PostActionResult>> => {
  const options = { params: { path: { ownerId, offerId } }, body: { expectedVersion } };
  const response = action === 'submit'
    ? await client.api.POST('/api/owner/owners/{ownerId}/offers/{offerId}/submit', options)
    : action === 'pause'
      ? await client.api.POST('/api/owner/owners/{ownerId}/offers/{offerId}/pause', options)
      : action === 'resume'
        ? await client.api.POST('/api/owner/owners/{ownerId}/offers/{offerId}/resume', options)
        : action === 'renew'
          ? await client.api.POST('/api/owner/owners/{ownerId}/offers/{offerId}/renew', options)
          : await client.api.POST('/api/owner/owners/{ownerId}/offers/{offerId}/remove', options);
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listPostPhotos = async (client: SessionClient, ownerId: string, offerId: string): Promise<RequestResult<PostPhoto[]>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/offers/{offerId}/media', {
    params: { path: { ownerId, offerId }, query: { page: 1, pageSize: 50 } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data.items, error: null };
};

export const addPostPhoto = async (client: SessionClient, ownerId: string, offerId: string, body: PostPhotoUpload): Promise<RequestResult<PostPhoto>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/offers/{offerId}/media', { params: { path: { ownerId, offerId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updatePostPhoto = async (client: SessionClient, ownerId: string, offerId: string, mediaId: string, body: PostPhotoUpdate): Promise<RequestResult<PostPhoto>> => {
  const response = await client.api.PATCH('/api/owner/owners/{ownerId}/offers/{offerId}/media/{mediaId}', { params: { path: { ownerId, offerId, mediaId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const reorderPostPhotos = async (client: SessionClient, ownerId: string, offerId: string, mediaIds: string[], expectedVersion: number): Promise<RequestResult<PostPhoto[]>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/offers/{offerId}/media/reorder', {
    params: { path: { ownerId, offerId } },
    body: { mediaIds, expectedVersion },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const removePostPhoto = async (client: SessionClient, ownerId: string, offerId: string, mediaId: string, expectedVersion: number): Promise<RequestResult<null>> => {
  const response = await client.api.DELETE('/api/owner/owners/{ownerId}/offers/{offerId}/media/{mediaId}', {
    params: { path: { ownerId, offerId, mediaId } },
    body: { expectedVersion },
  });
  if (response.error) return fail(response.error);
  return { data: null, error: null };
};

export const attachPropertyPhotos = async (client: SessionClient, ownerId: string, offerId: string, propertyMediaIds: string[]): Promise<RequestResult<PostPhoto[]>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/offers/{offerId}/media/from-property', {
    params: { path: { ownerId, offerId } },
    body: { propertyMediaIds },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
