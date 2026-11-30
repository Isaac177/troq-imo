import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { usePhotoManager } from '@/hooks/media/usePhotoManager';
import { addMedia, listMedia, removeMedia, reorderMedia, updateMedia } from '@/services/properties/properties.api';
import type { PropertyMedia } from '@/services/properties/properties.api';

const MAX_PHOTOS = 24;

export const usePropertyMedia = (propertyId: string | null, onChanged: () => void) => {
  const { t } = useTranslation('ownerMedia');
  const translate = t as unknown as (key: string) => string;
  const { client } = useSession();
  const [media, setMedia] = useState<PropertyMedia[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!propertyId) return;
    const result = await listMedia(client, propertyId);
    if (result.error) {
      setError(translate('errorGeneric'));
      return;
    }
    setMedia([...(result.data ?? [])].sort((left, right) => left.sortOrder - right.sortOrder));
  }, [client, propertyId, translate]);

  useEffect(() => {
    setMedia([]);
    setError(null);
    if (!propertyId) return;
    let active = true;
    setLoading(true);
    void load().finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [load, propertyId]);

  const refresh = useCallback(async () => {
    await load();
    onChanged();
  }, [load, onChanged]);

  const photos = usePhotoManager({
    mode: 'immediate',
    maxFiles: MAX_PHOTOS,
    targetId: propertyId ?? undefined,
    stored: media.map((photo) => ({
      id: photo.id, url: photo.url, fileName: photo.fileName, sizeBytes: photo.sizeBytes,
      altEn: photo.altEn, altFr: photo.altFr, isCover: photo.isCover, status: photo.status,
    })),
    upload: async (payload) => {
      if (!propertyId) return { error: translate('errorGeneric') };
      const result = await addMedia(client, propertyId, payload);
      return result.error || !result.data ? { error: result.error ?? translate('errorGeneric') } : { id: result.data.id, url: null };
    },
    onUploaded: refresh,
    onRemoveStored: async (id) => {
      if (!propertyId) return 'error';
      const photo = media.find((item) => item.id === id);
      if (!photo) return 'error';
      const result = await removeMedia(client, propertyId, id, photo.version);
      if (result.error) return result.error;
      await refresh();
      return null;
    },
    onSetCoverStored: async (id) => {
      if (!propertyId) return 'error';
      const photo = media.find((item) => item.id === id);
      if (!photo) return 'error';
      const result = await updateMedia(client, propertyId, id, { expectedVersion: photo.version, isCover: true });
      if (result.error) return result.error;
      await refresh();
      return null;
    },
    onReorderStored: async (ids) => {
      if (!propertyId) return 'error';
      const result = await reorderMedia(client, propertyId, ids);
      if (result.error) return result.error;
      await refresh();
      return null;
    },
    onUpdateAltStored: async (id, altEn, altFr) => {
      if (!propertyId) return 'error';
      const photo = media.find((item) => item.id === id);
      if (!photo) return 'error';
      const result = await updateMedia(client, propertyId, id, { expectedVersion: photo.version, altEn, altFr });
      if (result.error) return result.error;
      await refresh();
      return null;
    },
  });

  return { photos, loading, error };
};

export type PropertyMediaView = ReturnType<typeof usePropertyMedia>;
