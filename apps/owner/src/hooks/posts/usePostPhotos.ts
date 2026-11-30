import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { addPostPhoto, attachPropertyPhotos, listPostPhotos, removePostPhoto, reorderPostPhotos, updatePostPhoto } from '@/services/posts/posts.api';
import type { Post, PostPhoto } from '@/types/posts/posts';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import { usePhotoManager } from '@/hooks/media/usePhotoManager';

const MAX_PHOTOS = 12;

type Props = { post: Post; onChanged: () => Promise<void> };

export const usePostPhotos = ({ post, onChanged }: Props) => {
  const labels = usePostLabels();
  const { client } = useSession();
  const [photos, setPhotos] = useState<PostPhoto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const result = await listPostPhotos(client, post.ownerId, post.id);
    if (result.error) {
      setError(labels.error(result.error));
      return;
    }
    setPhotos([...(result.data ?? [])].sort((left, right) => left.position - right.position));
  }, [client, post.ownerId, post.id, labels]);

  useEffect(() => {
    setError(null);
    setLoading(true);
    void load().finally(() => setLoading(false));
  }, [load, post.version]);

  const refresh = useCallback(async () => {
    await load();
    await onChanged();
  }, [load, onChanged]);

  const manager = usePhotoManager({
    mode: 'immediate',
    maxFiles: MAX_PHOTOS,
    targetId: post.id,
    stored: photos.map((photo) => ({
      id: photo.id, url: photo.url ?? null, fileName: photo.fileName, sizeBytes: photo.sizeBytes,
      altEn: photo.altEn, altFr: photo.altFr, isCover: photo.isCover, status: photo.status,
    })),
    upload: async (payload) => {
      const result = await addPostPhoto(client, post.ownerId, post.id, payload);
      return result.error || !result.data ? { error: result.error ?? labels.error(null) } : { id: result.data.id, url: result.data.url };
    },
    onUploaded: refresh,
    onRemoveStored: async (id) => {
      const result = await removePostPhoto(client, post.ownerId, post.id, id, post.version);
      if (result.error) return result.error;
      await refresh();
      return null;
    },
    onSetCoverStored: async (id) => {
      const result = await updatePostPhoto(client, post.ownerId, post.id, id, { expectedVersion: post.version, isCover: true });
      if (result.error) return result.error;
      await refresh();
      return null;
    },
    onReorderStored: async (ids) => {
      const result = await reorderPostPhotos(client, post.ownerId, post.id, ids, post.version);
      if (result.error) return result.error;
      await refresh();
      return null;
    },
    onUpdateAltStored: async (id, altEn, altFr) => {
      const result = await updatePostPhoto(client, post.ownerId, post.id, id, { expectedVersion: post.version, altEn, altFr });
      if (result.error) return result.error;
      await refresh();
      return null;
    },
  });

  const attachReuse = async (ids: string[]) => {
    const result = await attachPropertyPhotos(client, post.ownerId, post.id, ids);
    return result.error ?? null;
  };

  return { photos: manager, loading, error, refresh, attachReuse, t: labels.translate, altFor: (photo: PostPhoto) => (labels.language === 'fr' ? photo.altFr || photo.altEn : photo.altEn || photo.altFr) || photo.fileName };
};

export type PostPhotosView = ReturnType<typeof usePostPhotos>;
