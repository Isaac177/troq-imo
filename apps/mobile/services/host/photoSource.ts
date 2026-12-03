import type { SessionClient } from '@mungini/session';
import { addPhoto, listPhotos, removePhoto, reorderPhotos, updatePhoto } from '@/services/host/posts.api';
import { addRevisionPhoto, getRevision, removeRevisionPhoto, reorderRevisionPhotos, updateRevisionPhoto } from '@/services/host/revisions.api';
import type { HostPhotoItem, HostPhotoTarget, HostResult } from '@/types/host/posts';

type Upload = { fileName: string; mimeType: string; contentBase64: string };

const item = (photo: { id: string; position?: number; isCover: boolean; url?: string | null; cardUrl?: string | null; fileName: string }, index: number): HostPhotoItem => ({
  id: photo.id,
  position: photo.position ?? index,
  isCover: photo.isCover,
  url: photo.url ?? null,
  cardUrl: photo.cardUrl ?? null,
  fileName: photo.fileName,
});

const ordered = (items: HostPhotoItem[]) => [...items].sort((left, right) => left.position - right.position);

export const photoSource = (client: SessionClient, ownerId: string, target: HostPhotoTarget) => ({
  list: async (): Promise<HostResult<HostPhotoItem[]>> => {
    if (target.revisionId) {
      const result = await getRevision(client, ownerId, target.listingId, target.revisionId);
      return result.data ? { data: ordered(result.data.photos.map(item)), error: null } : { data: null, error: result.error };
    }
    const result = await listPhotos(client, ownerId, target.listingId);
    return result.data ? { data: ordered(result.data.map(item)), error: null } : { data: null, error: result.error };
  },
  add: async (upload: Upload): Promise<string | null> => {
    const body = { ...upload, altEn: '', altFr: '' };
    if (target.revisionId) return (await addRevisionPhoto(client, ownerId, target.listingId, target.revisionId, { ...body, expectedRevisionVersion: target.version })).error;
    return (await addPhoto(client, ownerId, target.listingId, body)).error;
  },
  remove: async (id: string): Promise<string | null> => {
    if (target.revisionId) return (await removeRevisionPhoto(client, ownerId, target.listingId, target.revisionId, id, target.version)).error;
    return (await removePhoto(client, ownerId, target.listingId, id, target.version)).error;
  },
  cover: async (id: string): Promise<string | null> => {
    if (target.revisionId) return (await updateRevisionPhoto(client, ownerId, target.listingId, target.revisionId, id, { expectedRevisionVersion: target.version, isCover: true })).error;
    return (await updatePhoto(client, ownerId, target.listingId, id, { expectedVersion: target.version, isCover: true })).error;
  },
  reorder: async (ids: string[]): Promise<string | null> => {
    if (target.revisionId) return (await reorderRevisionPhotos(client, ownerId, target.listingId, target.revisionId, ids, target.version)).error;
    return (await reorderPhotos(client, ownerId, target.listingId, ids, target.version)).error;
  },
});
