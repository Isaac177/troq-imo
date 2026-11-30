import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type {
  Revision, RevisionCreateBody, RevisionDecisionBody, RevisionMediaFromProperty, RevisionMediaUpdate, RevisionMediaUpload,
  RevisionPage, RevisionPhoto, RevisionUpdateBody,
} from '@/types/posts/revisions';

export type RevisionResult<T> = { data: T | null; error: string | null };

const fail = <T>(error: unknown): RevisionResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listRevisions = async (client: SessionClient, ownerId: string, offerId: string, page = 1, pageSize = 20): Promise<RevisionResult<RevisionPage>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/offers/{offerId}/revisions', { params: { path: { ownerId, offerId }, query: { page, pageSize } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getRevision = async (client: SessionClient, ownerId: string, offerId: string, revisionId: string): Promise<RevisionResult<Revision>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/offers/{offerId}/revisions/{revisionId}', { params: { path: { ownerId, offerId, revisionId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createRevision = async (client: SessionClient, ownerId: string, offerId: string, body: RevisionCreateBody): Promise<RevisionResult<Revision>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/offers/{offerId}/revisions', { params: { path: { ownerId, offerId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateRevision = async (client: SessionClient, ownerId: string, offerId: string, revisionId: string, body: RevisionUpdateBody): Promise<RevisionResult<Revision>> => {
  const response = await client.api.PATCH('/api/owner/owners/{ownerId}/offers/{offerId}/revisions/{revisionId}', { params: { path: { ownerId, offerId, revisionId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const cancelRevision = async (client: SessionClient, ownerId: string, offerId: string, revisionId: string, expectedVersion: number): Promise<RevisionResult<Revision>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/offers/{offerId}/revisions/{revisionId}/cancel', { params: { path: { ownerId, offerId, revisionId } }, body: { expectedVersion } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const addRevisionPhoto = async (client: SessionClient, ownerId: string, offerId: string, revisionId: string, body: RevisionMediaUpload): Promise<RevisionResult<RevisionPhoto>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/offers/{offerId}/revisions/{revisionId}/media', { params: { path: { ownerId, offerId, revisionId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const attachRevisionPropertyPhotos = async (client: SessionClient, ownerId: string, offerId: string, revisionId: string, body: RevisionMediaFromProperty): Promise<RevisionResult<RevisionPhoto[]>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/offers/{offerId}/revisions/{revisionId}/media/from-property', { params: { path: { ownerId, offerId, revisionId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateRevisionPhoto = async (client: SessionClient, ownerId: string, offerId: string, revisionId: string, mediaId: string, body: RevisionMediaUpdate): Promise<RevisionResult<RevisionPhoto>> => {
  const response = await client.api.PATCH('/api/owner/owners/{ownerId}/offers/{offerId}/revisions/{revisionId}/media/{mediaId}', { params: { path: { ownerId, offerId, revisionId, mediaId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const reorderRevisionPhotos = async (client: SessionClient, ownerId: string, offerId: string, revisionId: string, mediaIds: string[], expectedRevisionVersion: number): Promise<RevisionResult<RevisionPhoto[]>> => {
  const response = await client.api.POST('/api/owner/owners/{ownerId}/offers/{offerId}/revisions/{revisionId}/media/reorder', { params: { path: { ownerId, offerId, revisionId } }, body: { mediaIds, expectedRevisionVersion } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const removeRevisionPhoto = async (client: SessionClient, ownerId: string, offerId: string, revisionId: string, mediaId: string, expectedRevisionVersion: number): Promise<RevisionResult<Revision>> => {
  const response = await client.api.DELETE('/api/owner/owners/{ownerId}/offers/{offerId}/revisions/{revisionId}/media/{mediaId}', { params: { path: { ownerId, offerId, revisionId, mediaId } }, body: { expectedRevisionVersion } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const decideRevision = async (client: SessionClient, offerId: string, revisionId: string, body: RevisionDecisionBody): Promise<RevisionResult<Revision>> => {
  const response = await client.api.POST('/api/admin/offers/{offerId}/revisions/{revisionId}/decide', { params: { path: { offerId, revisionId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getAdminRevision = async (client: SessionClient, offerId: string, revisionId: string): Promise<RevisionResult<Revision>> => {
  const response = await client.api.GET('/api/admin/offers/{offerId}/revisions/{revisionId}', { params: { path: { offerId, revisionId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
