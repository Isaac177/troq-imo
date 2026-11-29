import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useBatchUpload } from '@/hooks/media/useBatchUpload';
import { addMedia, listMedia, removeMedia, updateMedia } from '@/services/properties/properties.api';
import type { PropertyMedia } from '@/services/properties/properties.api';

const KNOWN_ERRORS = ['MEDIA_NOT_FOUND', 'MEDIA_CLIENT_KEY_INVALID', 'MEDIA_CONTENT_INVALID', 'MEDIA_MIME_TYPE_INVALID', 'MEDIA_ALT_TEXT_TOO_LONG', 'MEDIA_COVER_CANNOT_BE_CLEARED', 'MEDIA_COVER_NOT_READY', 'MEDIA_VERSION_CONFLICT', 'FORBIDDEN'];
const MAX_PHOTOS = 24;

export const usePropertyMedia = (propertyId: string | null, onChanged: () => void) => {
  const { t } = useTranslation('owner');
  const translate = t as unknown as (key: string) => string;
  const { t: posts } = useTranslation('ownerPosts');
  const postsText = posts as unknown as (key: string) => string;
  const { client } = useSession();
  const [media, setMedia] = useState<PropertyMedia[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<PropertyMedia | null>(null);

  const message = (code: string | null) => (code && KNOWN_ERRORS.includes(code) ? translate(`photoErrors.${code}`) : translate('photoErrors.generic'));

  const load = async (): Promise<PropertyMedia[]> => {
    if (!propertyId) return [];
    const result = await listMedia(client, propertyId);
    if (result.error) {
      setError(message(result.error));
      return [];
    }
    const sorted = [...(result.data ?? [])].sort((left, right) => left.sortOrder - right.sortOrder);
    setMedia(sorted);
    return sorted;
  };

  useEffect(() => {
    setMedia([]);
    setNotice(null);
    setError(null);
    if (!propertyId) return;
    let active = true;
    setLoading(true);
    void load().finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [client, propertyId]);

  const batch = useBatchUpload({
    maxFiles: Math.max(1, MAX_PHOTOS - media.length),
    invalidSize: message('MEDIA_CONTENT_INVALID'),
    invalidType: message('MEDIA_MIME_TYPE_INVALID'),
    unreadable: message(null),
    upload: async (payload) => {
      if (!propertyId) return message(null);
      try {
        const result = await addMedia(client, propertyId, payload);
        if (result.error || !result.data || result.data.status !== 'READY') return message(result.error);
        return null;
      } catch {
        return message(null);
      }
    },
    onUploaded: async () => {
      const fresh = await load();
      const first = fresh.find((item) => item.status === 'READY');
      if (propertyId && first && !fresh.some((item) => item.isCover)) {
        await updateMedia(client, propertyId, first.id, { expectedVersion: first.version, isCover: true });
        await load();
      }
      setNotice(translate('photoUploaded'));
      onChanged();
    },
  });

  const openUpload = () => {
    batch.reset();
    setOpen(true);
  };

  const setCoverPhoto = async (photo: PropertyMedia) => {
    if (!propertyId) return;
    setError(null);
    const result = await updateMedia(client, propertyId, photo.id, { expectedVersion: photo.version, isCover: true });
    if (result.error) {
      setError(message(result.error));
      return;
    }
    setNotice(translate('coverSet'));
    await load();
    onChanged();
  };

  const move = async (photo: PropertyMedia, direction: -1 | 1) => {
    if (!propertyId) return;
    const index = media.findIndex((item) => item.id === photo.id);
    const neighbor = media[index + direction];
    if (!neighbor) return;
    setError(null);
    const first = await updateMedia(client, propertyId, photo.id, { expectedVersion: photo.version, sortOrder: neighbor.sortOrder });
    if (first.error) {
      setError(message(first.error));
      return;
    }
    const second = await updateMedia(client, propertyId, neighbor.id, { expectedVersion: neighbor.version, sortOrder: photo.sortOrder });
    if (second.error) {
      setError(message(second.error));
    }
    await load();
    onChanged();
  };

  const confirmRemove = async () => {
    if (!propertyId || !removeTarget) return;
    setBusy(true);
    const result = await removeMedia(client, propertyId, removeTarget.id, removeTarget.version);
    setBusy(false);
    if (result.error) {
      setError(message(result.error));
      setRemoveTarget(null);
      return;
    }
    setRemoveTarget(null);
    setNotice(translate('photoRemoved'));
    await load();
    onChanged();
  };

  return {
    media, loading, error, notice, open, setOpen, openUpload, batch,
    busy, setCoverPhoto, move, removeTarget, setRemoveTarget, confirmRemove,
    altFor: (photo: PropertyMedia) => photo.altEn || photo.altFr || photo.fileName,
    statusLabel: (status: string) => {
      const key = `photoStatuses.${status}`;
      const label = translate(key);
      return label === key ? status : label;
    },
    labels: {
      propertyMedia: translate('propertyMedia'), addPhoto: translate('addPhoto'), choosePhoto: translate('choosePhoto'),
      photoAltEn: translate('photoAltEn'), photoAltFr: translate('photoAltFr'), cover: translate('coverPhoto'), setCover: translate('setCover'),
      moveUp: translate('moveUp'), moveDown: translate('moveDown'), removePhoto: translate('removePhoto'), noPhotos: translate('noPhotos'),
      confirmRemoveTitle: translate('confirmRemovePhotoTitle'), confirmRemoveBody: translate('confirmRemovePhotoBody'),
      close: translate('close'), dismiss: translate('close'), error: translate('photoErrors.generic'),
      choosePhotos: postsText('choosePhotos'), startUpload: postsText('startUpload'), retryFailed: postsText('retryFailed'),
      uploadPending: postsText('uploadPending'), uploadUploading: postsText('uploadUploading'), uploadDone: postsText('uploadDone'), uploadFailed: postsText('uploadFailed'),
    },
  };
};

export type PropertyMediaView = ReturnType<typeof usePropertyMedia>;
