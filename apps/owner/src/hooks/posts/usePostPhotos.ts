import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { addPostPhoto, attachPropertyPhotos, listPostPhotos, removePostPhoto, reorderPostPhotos, updatePostPhoto } from '@/services/posts/posts.api';
import type { Post, PostPhoto } from '@/types/posts/posts';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import { usePhotoManager } from '@/hooks/media/usePhotoManager';

const MAX_PHOTOS = 12;

type Props = { post: Post | null; ownerId?: string; ensure?: () => Promise<string | null>; onChanged: () => Promise<void> };

export const usePostPhotos = ({ post, ownerId, ensure, onChanged }: Props) => {
  const owner = post?.ownerId ?? ownerId ?? '';
  const offerId = post?.id ?? null;
  const version = post?.version ?? 0;
  const labels = usePostLabels();
  const { client } = useSession();
  const [photos, setPhotos] = useState<PostPhoto[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!offerId) {
      setPhotos([]);
      return;
    }
    const result = await listPostPhotos(client, owner, offerId);
    if (result.error) {
      setErrorCode(result.error);
      return;
    }
    setErrorCode(null);
    setPhotos([...(result.data ?? [])].sort((left, right) => left.position - right.position));
  }, [client, owner, offerId]);

  useEffect(() => {
    setErrorCode(null);
    setLoading(true);
    void load().finally(() => setLoading(false));
  }, [load, version]);

  const refresh = useCallback(async () => {
    await load();
    await onChanged();
  }, [load, onChanged]);

  const manager = usePhotoManager({
    mode: 'immediate',
    maxFiles: MAX_PHOTOS,
    targetId: offerId ?? undefined,
    stored: photos.map((photo) => ({
      id: photo.id, url: photo.url ?? null, fileName: photo.fileName, sizeBytes: photo.sizeBytes,
      altEn: photo.altEn, altFr: photo.altFr, isCover: photo.isCover, status: photo.status,
    })),
    upload: async (payload) => {
      const target = offerId ?? (ensure ? await ensure() : null);
      if (!target) return { error: labels.error(null) };
      const result = await addPostPhoto(client, owner, target, payload);
      return result.error || !result.data ? { error: result.error ?? labels.error(null) } : { id: result.data.id, url: result.data.url };
    },
    onUploaded: refresh,
    onRemoveStored: async (id) => {
      const result = await removePostPhoto(client, owner, offerId ?? '', id, version);
      if (result.error) return result.error;
      await refresh();
      return null;
    },
    onSetCoverStored: async (id) => {
      const result = await updatePostPhoto(client, owner, offerId ?? '', id, { expectedVersion: version, isCover: true });
      if (result.error) return result.error;
      await refresh();
      return null;
    },
    onReorderStored: async (ids) => {
      const result = await reorderPostPhotos(client, owner, offerId ?? '', ids, version);
      if (result.error) return result.error;
      await refresh();
      return null;
    },
    onUpdateAltStored: async (id, altEn, altFr) => {
      const result = await updatePostPhoto(client, owner, offerId ?? '', id, { expectedVersion: version, altEn, altFr });
      if (result.error) return result.error;
      await refresh();
      return null;
    },
  });

  const attachReuse = async (ids: string[]) => {
    const target = offerId ?? (ensure ? await ensure() : null);
    if (!target) return labels.error(null);
    const result = await attachPropertyPhotos(client, owner, target, ids);
    return result.error ?? null;
  };

  return { photos: manager, loading, error: errorCode ? labels.error(errorCode) : null, refresh, attachReuse, t: labels.translate, altFor: (photo: PostPhoto) => (labels.language === 'fr' ? photo.altFr || photo.altEn : photo.altEn || photo.altFr) || photo.fileName };
};

export type PostPhotosView = ReturnType<typeof usePostPhotos>;
