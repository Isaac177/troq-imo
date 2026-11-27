import { useEffect, useState, type ChangeEvent } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { addTemplateMedia, listTemplateMedia, removeTemplateMedia, updateTemplateMedia } from '@/services/catalog/catalog.api';
import { useCatalogError } from './useCatalogError';
import type { CatalogMedia } from '@/types/catalog/catalog';

const MAX_BYTES = 5 * 1024 * 1024;
const MIME_TYPES = ['image/jpeg', 'image/png'];

type Picked = { fileName: string; mimeType: string; contentBase64: string };

export const useCatalogMedia = (templateId: string, onChanged: () => void) => {
  const { t } = useTranslation('adminCatalog');
  const translate = t as unknown as (key: string) => string;
  const message = useCatalogError();
  const { client } = useSession();
  const [media, setMedia] = useState<CatalogMedia[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [altEn, setAltEn] = useState('');
  const [altFr, setAltFr] = useState('');
  const [cover, setCover] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<CatalogMedia | null>(null);

  const load = async () => {
    const result = await listTemplateMedia(client, templateId);
    if (result.error) {
      setError(message(result.error));
      return;
    }
    setMedia([...(result.data ?? [])].sort((left, right) => left.sortOrder - right.sortOrder));
  };

  useEffect(() => {
    let active = true;
    setMedia([]);
    setNotice(null);
    setError(null);
    setUploadOpen(false);
    setRemoveTarget(null);
    setLoading(true);
    void load().finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [client, templateId]);

  const openUpload = () => {
    setPicked(null);
    setAltEn('');
    setAltFr('');
    setCover(media.length === 0);
    setFormError(null);
    setUploadOpen(true);
  };

  const closeUpload = () => {
    setUploadOpen(false);
    setFormError(null);
  };

  const pickFile = (file: File) => {
    setFormError(null);
    if (file.size > MAX_BYTES) {
      setFormError(message('MEDIA_CONTENT_INVALID'));
      return;
    }
    if (!MIME_TYPES.includes(file.type)) {
      setFormError(message('MEDIA_MIME_TYPE_INVALID'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const value = typeof reader.result === 'string' ? reader.result : '';
      const contentBase64 = value.includes(',') ? value.slice(value.indexOf(',') + 1) : value;
      setPicked({ fileName: file.name, mimeType: file.type, contentBase64 });
    };
    reader.onerror = () => setFormError(translate('errors.generic'));
    reader.readAsDataURL(file);
  };

  const chooseFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) pickFile(file);
  };

  const submit = async () => {
    if (!picked) return;
    setBusy(true);
    setFormError(null);
    const result = await addTemplateMedia(client, templateId, { ...picked, altEn, altFr });
    if (result.error || !result.data) {
      setBusy(false);
      setFormError(message(result.error));
      return;
    }
    let coverError: string | null = null;
    if (cover) {
      const coverResult = await updateTemplateMedia(client, templateId, result.data.id, { expectedVersion: result.data.version, isCover: true });
      if (coverResult.error) coverError = message(coverResult.error);
    }
    setBusy(false);
    setUploadOpen(false);
    await load();
    if (coverError) setError(coverError);
    else setNotice(translate('media.uploaded'));
    onChanged();
  };

  const setCoverPhoto = async (photo: CatalogMedia) => {
    setError(null);
    const result = await updateTemplateMedia(client, templateId, photo.id, { expectedVersion: photo.version, isCover: true });
    if (result.error) {
      setError(message(result.error));
      return;
    }
    setNotice(translate('media.coverSet'));
    await load();
    onChanged();
  };

  const move = async (photo: CatalogMedia, direction: -1 | 1) => {
    const index = media.findIndex((item) => item.id === photo.id);
    const neighbor = media[index + direction];
    if (!neighbor) return;
    setError(null);
    const first = await updateTemplateMedia(client, templateId, photo.id, { expectedVersion: photo.version, sortOrder: neighbor.sortOrder });
    if (first.error) {
      setError(message(first.error));
      return;
    }
    const second = await updateTemplateMedia(client, templateId, neighbor.id, { expectedVersion: neighbor.version, sortOrder: photo.sortOrder });
    if (second.error) setError(message(second.error));
    await load();
    onChanged();
  };

  const confirmRemove = async () => {
    if (!removeTarget) return;
    setBusy(true);
    const result = await removeTemplateMedia(client, templateId, removeTarget.id, removeTarget.version);
    setBusy(false);
    setRemoveTarget(null);
    if (result.error) {
      setError(message(result.error));
      return;
    }
    setNotice(translate('media.removed'));
    await load();
    onChanged();
  };

  return {
    media,
    loading,
    error,
    notice,
    uploadOpen,
    openUpload,
    closeUpload,
    picked,
    chooseFile,
    altEn,
    setAltEn,
    altFr,
    setAltFr,
    cover,
    setCover,
    busy,
    formError,
    submit: () => void submit(),
    setCoverPhoto: (photo: CatalogMedia) => void setCoverPhoto(photo),
    move: (photo: CatalogMedia, direction: -1 | 1) => void move(photo, direction),
    removeTarget,
    setRemoveTarget,
    confirmRemove: () => void confirmRemove(),
    cancelRemove: () => setRemoveTarget(null),
    altFor: (photo: CatalogMedia) => photo.altEn || photo.altFr || photo.fileName,
    statusLabel: (value: string) => {
      const key = `media.statuses.${value}`;
      const label = translate(key);
      return label === key ? value : label;
    },
    labels: {
      title: translate('media.title'),
      addPhoto: translate('media.addPhoto'),
      choosePhoto: translate('media.choosePhoto'),
      altEn: translate('media.altEn'),
      altFr: translate('media.altFr'),
      coverPhoto: translate('media.coverPhoto'),
      setCover: translate('media.setCover'),
      cover: translate('media.cover'),
      moveUp: translate('media.moveUp'),
      moveDown: translate('media.moveDown'),
      removePhoto: translate('media.removePhoto'),
      removeBody: translate('media.removeBody'),
      noPhotos: translate('media.noPhotos'),
      upload: translate('media.upload'),
      cancel: translate('media.cancel'),
      dismiss: translate('media.dismiss'),
    },
  };
};

export type CatalogMediaView = ReturnType<typeof useCatalogMedia>;
