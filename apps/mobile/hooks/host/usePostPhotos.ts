import { useCallback, useEffect, useState } from 'react';
import { launchCameraAsync, launchImageLibraryAsync, requestCameraPermissionsAsync } from 'expo-image-picker';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { haptic } from '@mungini/ui-native';
import { useHostLabels } from '@/hooks/host/useHostLabels';
import { photoSource } from '@/services/host/photoSource';
import type { HostPhotoItem, HostPhotoTarget } from '@/types/host/posts';
import { preparePhoto } from '@/utils/host/preparePhoto';

export const defaultMaxPhotos = 12;

export type PendingPhoto = { key: string; uri: string; status: 'uploading' | 'failed'; error: string | null };

type Props = { ownerId: string; target: HostPhotoTarget | null; min: number; max: number; onChanged: () => Promise<void> };

export const usePostPhotos = ({ ownerId, target, min, max, onChanged }: Props) => {
  const { client } = useSession();
  const labels = useHostLabels();
  const { t } = useTranslation('mobileHost');
  const [photos, setPhotos] = useState<HostPhotoItem[]>([]);
  const [pending, setPending] = useState<PendingPhoto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const key = target ? `${target.listingId}:${target.revisionId ?? ''}:${target.version}` : '';

  const load = useCallback(async () => {
    if (!target) {
      setPhotos([]);
      return;
    }
    const result = await photoSource(client, ownerId, target).list();
    if (result.error) {
      setError(labels.error(result.error));
      return;
    }
    setError(null);
    setPhotos(result.data ?? []);
  }, [client, ownerId, key]);

  useEffect(() => {
    setLoading(true);
    void load().finally(() => setLoading(false));
  }, [load]);

  const refresh = useCallback(async () => {
    await load();
    await onChanged();
  }, [load, onChanged]);

  const upload = useCallback(
    async (assets: { uri: string; width: number; height: number }[]) => {
      if (!target) return;
      const source = photoSource(client, ownerId, target);
      const room = Math.max(0, max - photos.length);
      for (const [index, asset] of assets.slice(0, room).entries()) {
        const key = `${Date.now()}-${index}`;
        setPending((current) => [...current, { key, uri: asset.uri, status: 'uploading', error: null }]);
        try {
          const prepared = await preparePhoto(asset, index);
          const failure = await source.add({ fileName: prepared.fileName, mimeType: prepared.mimeType, contentBase64: prepared.contentBase64 });
          if (failure) throw new Error(failure);
          setPending((current) => current.filter((item) => item.key !== key));
          await refresh();
        } catch (failure) {
          const code = failure instanceof Error ? failure.message : null;
          setPending((current) => current.map((item) => (item.key === key ? { ...item, status: 'failed', error: labels.error(code) } : item)));
          void haptic.failure();
        }
      }
    },
    [client, ownerId, key, max, photos.length, refresh, labels],
  );

  const pickFromLibrary = useCallback(async () => {
    const room = Math.max(1, max - photos.length);
    const result = await launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: room, quality: 1 });
    if (result.canceled) return;
    await upload(result.assets);
  }, [max, photos.length, upload]);

  const takePhoto = useCallback(async () => {
    const permission = await requestCameraPermissionsAsync();
    if (!permission.granted) {
      setError(t('photos.cameraDenied'));
      return;
    }
    const result = await launchCameraAsync({ mediaTypes: ['images'], quality: 1 });
    if (result.canceled) return;
    await upload(result.assets);
  }, [t, upload]);

  const dismissPending = useCallback((key: string) => setPending((current) => current.filter((item) => item.key !== key)), []);

  const remove = useCallback(
    async (id: string) => {
      if (!target) return;
      const failure = await photoSource(client, ownerId, target).remove(id);
      if (failure) setError(labels.error(failure));
      else await refresh();
    },
    [client, ownerId, key, refresh, labels],
  );

  const makeCover = useCallback(
    async (id: string) => {
      if (!target) return;
      const failure = await photoSource(client, ownerId, target).cover(id);
      if (failure) setError(labels.error(failure));
      else await refresh();
    },
    [client, ownerId, key, refresh, labels],
  );

  const move = useCallback(
    async (id: string, direction: -1 | 1) => {
      if (!target) return;
      const ids = photos.map((photo) => photo.id);
      const from = ids.indexOf(id);
      const to = from + direction;
      if (from < 0 || to < 0 || to >= ids.length) return;
      const next = [...ids];
      next.splice(to, 0, ...next.splice(from, 1));
      const failure = await photoSource(client, ownerId, target).reorder(next);
      if (failure) setError(labels.error(failure));
      else await refresh();
    },
    [client, ownerId, key, photos, refresh, labels],
  );

  return {
    photos,
    pending,
    loading,
    error,
    count: photos.length,
    min,
    max,
    full: photos.length + pending.filter((item) => item.status === 'uploading').length >= max,
    busy: pending.some((item) => item.status === 'uploading'),
    pickFromLibrary: () => void pickFromLibrary(),
    takePhoto: () => void takePhoto(),
    dismissPending,
    remove: (id: string) => void remove(id),
    makeCover: (id: string) => void makeCover(id),
    move: (id: string, direction: -1 | 1) => void move(id, direction),
  };
};

export type PostPhotosView = ReturnType<typeof usePostPhotos>;
