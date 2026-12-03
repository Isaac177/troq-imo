import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { components } from '@mungini/api';
import type { HostRevision as Revision, HostRevisionPage as RevisionPage, HostRevisionPhoto as RevisionPhoto, HostRevisionUpdateBody as RevisionUpdateBody } from '@/types/host/revisions';
import type { HostResult as RevisionResult } from '@/types/host/posts';

type RevisionCreateBody = components['schemas']['CreateOfferRevisionInput'];
type RevisionMediaUpload = components['schemas']['RevisionMediaInput'];
type RevisionMediaUpdate = components['schemas']['UpdateRevisionMediaInput'];

const fail = <T>(error: unknown): RevisionResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listRevisions = async (client: SessionClient, ownerId: string, offerId: string, page = 1, pageSize = 20): Promise<RevisionResult<RevisionPage>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/listings/{listingId}/revisions', { params: { path: { ownerId, listingId: offerId }, query: { page, pageSize } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getRevision = async (client: SessionClient, ownerId: string, offerId: string, revisionId: string): Promise<RevisionResult<Revision>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/listings/{listingId}/revisions/{revisionId}', { params: { path: { ownerId, listingId: offerId, revisionId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createRevision = async (client: SessionClient, ownerId: string, offerId: string, body: RevisionCreateBody): Promise<RevisionResult<Revision>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/listings/{listingId}/revisions', { params: { path: { ownerId, listingId: offerId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateRevision = async (client: SessionClient, ownerId: string, offerId: string, revisionId: string, body: RevisionUpdateBody): Promise<RevisionResult<Revision>> => {
  const response = await client.api.PATCH('/api/owner/owners/{ownerId}/listings/{listingId}/revisions/{revisionId}', { params: { path: { ownerId, listingId: offerId, revisionId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const cancelRevision = async (client: SessionClient, ownerId: string, offerId: string, revisionId: string, expectedVersion: number): Promise<RevisionResult<Revision>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/listings/{listingId}/revisions/{revisionId}/cancel', { params: { path: { ownerId, listingId: offerId, revisionId } }, body: { expectedVersion } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const addRevisionPhoto = async (client: SessionClient, ownerId: string, offerId: string, revisionId: string, body: RevisionMediaUpload): Promise<RevisionResult<RevisionPhoto>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/listings/{listingId}/revisions/{revisionId}/media', { params: { path: { ownerId, listingId: offerId, revisionId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateRevisionPhoto = async (client: SessionClient, ownerId: string, offerId: string, revisionId: string, mediaId: string, body: RevisionMediaUpdate): Promise<RevisionResult<RevisionPhoto>> => {
  const response = await client.api.PATCH('/api/owner/owners/{ownerId}/listings/{listingId}/revisions/{revisionId}/media/{mediaId}', { params: { path: { ownerId, listingId: offerId, revisionId, mediaId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const reorderRevisionPhotos = async (client: SessionClient, ownerId: string, offerId: string, revisionId: string, mediaIds: string[], expectedRevisionVersion: number): Promise<RevisionResult<RevisionPhoto[]>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/listings/{listingId}/revisions/{revisionId}/media/reorder', { params: { path: { ownerId, listingId: offerId, revisionId } }, body: { mediaIds, expectedRevisionVersion } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const removeRevisionPhoto = async (client: SessionClient, ownerId: string, offerId: string, revisionId: string, mediaId: string, expectedRevisionVersion: number): Promise<RevisionResult<Revision>> => {
  const response = await client.api.DELETE('/api/owner/owners/{ownerId}/listings/{listingId}/revisions/{revisionId}/media/{mediaId}', { params: { path: { ownerId, listingId: offerId, revisionId, mediaId } }, body: { expectedRevisionVersion } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};


