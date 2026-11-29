import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { addPostPhoto, listPostPhotos, removePostPhoto, updatePostPhoto } from '@/services/posts/posts.api';
import type { Post, PostPhoto } from '@/types/posts/posts';
import { usePostLabels } from '@/hooks/posts/usePostLabels';

const MAX_BYTES = 5 * 1024 * 1024;

type Picked = { fileName: string; mimeType: string; contentBase64: string };
type Props = { post: Post; onChanged: () => Promise<void> };

export const usePostPhotos = ({ post, onChanged }: Props) => {
  const labels = usePostLabels();
  const { client } = useSession();
  const [photos, setPhotos] = useState<PostPhoto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [altEn, setAltEn] = useState('');
  const [altFr, setAltFr] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<PostPhoto | null>(null);
  const editable = ['DRAFT', 'CHANGES_REQUESTED', 'PAUSED'].includes(post.status);

  const load = useCallback(async () => {
    const result = await listPostPhotos(client, post.ownerId, post.id);
    if (result.error) {
      setError(labels.error(result.error));
      return;
    }
    setPhotos([...(result.data ?? [])].sort((left, right) => left.position - right.position));
  }, [client, post.ownerId, post.id]);

  useEffect(() => {
    setNotice(null);
    setError(null);
    setLoading(true);
    void load().finally(() => setLoading(false));
  }, [load, post.version]);

  const afterChange = async (message: string) => {
    setNotice(message);
    await onChanged();
  };

  const openUpload = () => {
    setPicked(null);
    setAltEn('');
    setAltFr('');
    setFormError(null);
    setOpen(true);
  };

  const pickFile = (file: File) => {
    setFormError(null);
    if (file.size > MAX_BYTES) {
      setFormError(labels.error('OFFER_MEDIA_CONTENT_INVALID'));
      return;
    }
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setFormError(labels.error('OFFER_MEDIA_MIME_TYPE_INVALID'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const value = typeof reader.result === 'string' ? reader.result : '';
      setPicked({ fileName: file.name, mimeType: file.type, contentBase64: value.includes(',') ? value.slice(value.indexOf(',') + 1) : value });
    };
    reader.onerror = () => setFormError(labels.error('OFFER_MEDIA_CONTENT_INVALID'));
    reader.readAsDataURL(file);
  };

  const submit = async () => {
    if (!picked) return;
    setBusy(true);
    setFormError(null);
    const result = await addPostPhoto(client, post.ownerId, post.id, { ...picked, altEn, altFr });
    setBusy(false);
    if (result.error) {
      setFormError(labels.error(result.error));
      return;
    }
    setOpen(false);
    await afterChange(labels.translate('photoUploaded'));
  };

  const setCover = async (photo: PostPhoto) => {
    const result = await updatePostPhoto(client, post.ownerId, post.id, photo.id, { expectedVersion: post.version, isCover: true });
    if (result.error) {
      setError(labels.error(result.error));
      return;
    }
    await afterChange(labels.translate('actionDone'));
  };

  const move = async (photo: PostPhoto, direction: -1 | 1) => {
    const neighbor = photos[photos.findIndex((item) => item.id === photo.id) + direction];
    if (!neighbor) return;
    const result = await updatePostPhoto(client, post.ownerId, post.id, photo.id, { expectedVersion: post.version, position: neighbor.position });
    if (result.error) {
      setError(labels.error(result.error));
      return;
    }
    await afterChange(labels.translate('actionDone'));
  };

  const confirmRemove = async () => {
    if (!removeTarget) return;
    setBusy(true);
    const result = await removePostPhoto(client, post.ownerId, post.id, removeTarget.id, post.version);
    setBusy(false);
    setRemoveTarget(null);
    if (result.error) {
      setError(labels.error(result.error));
      return;
    }
    await afterChange(labels.translate('photoRemoved'));
  };

  return {
    photos, loading, error, notice, editable, open, setOpen, openUpload, picked, pickFile, altEn, setAltEn, altFr, setAltFr,
    busy, formError, submit, setCover, move, removeTarget, setRemoveTarget, confirmRemove,
    altFor: (photo: PostPhoto) => (labels.language === 'fr' ? photo.altFr || photo.altEn : photo.altEn || photo.altFr) || photo.fileName,
    t: labels.translate,
  };
};

export type PostPhotosView = ReturnType<typeof usePostPhotos>;
