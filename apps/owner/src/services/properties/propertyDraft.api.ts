import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { PhotoUploadPayload } from '@/types/media/media';

export type DraftPhoto = { id: string; fileName: string; sizeBytes: number; url?: string | null };
export type PropertyDraft = { id: string; ownerId: string; form: Record<string, unknown>; photos: DraftPhoto[] };
export type DraftSummary = {
  id: string;
  ownerId: string;
  ownerName: string;
  nameEn: string;
  nameFr: string;
  neighborhood: string;
  propertyType?: string | null;
  photoCount: number;
  coverUrl?: string | null;
  progress: number;
  updatedAt: string;
};
export type DraftResult<T> = { data: T | null; error: string | null };

const fail = <T>(error: unknown): DraftResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listPropertyDrafts = async (client: SessionClient, page: number, pageSize: number): Promise<DraftResult<{ items: DraftSummary[]; total: number }>> => {
  const response = await client.api.GET('/api/owner/property-drafts', { params: { query: { page, pageSize } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: { items: response.data.data.items, total: response.data.data.total }, error: null };
};

export const createPropertyDraft = async (client: SessionClient, ownerId: string, form: Record<string, unknown>): Promise<DraftResult<PropertyDraft>> => {
  const response = await client.api.POST('/api/owner/property-drafts', { body: { ownerId, form: form as Record<string, never> } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getPropertyDraft = async (client: SessionClient, draftId: string): Promise<DraftResult<PropertyDraft>> => {
  const response = await client.api.GET('/api/owner/property-drafts/{draftId}', { params: { path: { draftId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const savePropertyDraft = async (client: SessionClient, draftId: string, form: Record<string, unknown>): Promise<DraftResult<true>> => {
  const response = await client.api.PUT('/api/owner/property-drafts/{draftId}', { params: { path: { draftId } }, body: { form: form as Record<string, never> } });
  if (response.error || !response.data) return fail(response.error);
  return { data: true, error: null };
};

export const addPropertyDraftPhoto = async (client: SessionClient, draftId: string, payload: PhotoUploadPayload): Promise<DraftResult<DraftPhoto>> => {
  const response = await client.api.POST('/api/owner/property-drafts/{draftId}/photos', {
    params: { path: { draftId } },
    body: { fileName: payload.fileName, mimeType: payload.mimeType, contentBase64: payload.contentBase64 },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const removePropertyDraftPhoto = async (client: SessionClient, photoId: string): Promise<DraftResult<true>> => {
  const response = await client.api.DELETE('/api/owner/property-draft-photos/{photoId}', { params: { path: { photoId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: true, error: null };
};

export const discardPropertyDraft = async (client: SessionClient, draftId: string): Promise<DraftResult<true>> => {
  const response = await client.api.DELETE('/api/owner/property-drafts/{draftId}', { params: { path: { draftId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: true, error: null };
};

export const attachPropertyDraft = async (client: SessionClient, draftId: string, propertyId: string): Promise<DraftResult<number>> => {
  const response = await client.api.POST('/api/owner/property-drafts/{draftId}/attach', { params: { path: { draftId } }, body: { propertyId } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data.attached, error: null };
};
