import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { runPostAction, updateAd } from '@/services/posts/posts.api';
import { addRevisionPhoto, cancelRevision, createRevision, getRevision, listRevisions, removeRevisionPhoto, reorderRevisionPhotos, updateRevision, updateRevisionPhoto, attachRevisionPropertyPhotos } from '@/services/posts/revisions.api';
import type { Post } from '@/types/posts/posts';
import type { Revision } from '@/types/posts/revisions';
import { useListingForm } from '@/hooks/posts/useListingForm';
import { usePostPhotos } from '@/hooks/posts/usePostPhotos';
import { DEFAULT_MAX_PHOTOS, type PhotoLimits } from '@/hooks/posts/usePhotoLimits';
import { seedFrom } from '@/types/posts/listingForm';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import { usePhotoManager } from '@/hooks/media/usePhotoManager';

type Props = { post: Post; onChanged: () => Promise<void> };

const EDITABLE = ['DRAFT', 'CHANGES_REQUESTED', 'PAUSED'];

export const usePostEditForm = ({ post, onChanged }: Props) => {
  const labels = usePostLabels();
  const { client } = useSession();
  const isLive = post.status === 'LIVE';
  const editable = isLive || EDITABLE.includes(post.status);
  const language = labels.language.startsWith('fr') ? 'fr' : 'en';
  const form = useListingForm({ seed: seedFrom(post, language) });
  const rules = form.catalog.rules;
  const limits: PhotoLimits | null = rules ? { min: rules.photosMin, max: rules.photosMax } : null;
  const postPhotos = usePostPhotos({ post, limits, onChanged });
  const [revision, setRevision] = useState<Revision | null>(null);
  const [loading, setLoading] = useState(isLive);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const applyRevision = useCallback((next: Revision) => {
    setRevision(next);
    form.reset(seedFrom(next, language));
  }, []);

  useEffect(() => {
    if (!isLive) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    void listRevisions(client, post.ownerId, post.id).then(async (page) => {
      const pending = page.data?.items.find((item: { id: string; status: string }) => item.status === 'PENDING');
      if (!active) return;
      if (pending) {
        const detail = await getRevision(client, post.ownerId, post.id, pending.id);
        if (active && detail.data) applyRevision(detail.data);
        if (active && detail.error) setError(labels.error(detail.error));
        return;
      }
      const created = await createRevision(client, post.ownerId, post.id, { expectedOfferVersion: post.version });
      if (!active) return;
      if (created.data) applyRevision(created.data);
      else setError(labels.error(created.error));
    }).catch(() => active && setError(labels.error(null))).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [client, post.id, post.version, isLive]);

  const refresh = useCallback(async () => {
    if (!revision) return;
    const result = await getRevision(client, post.ownerId, post.id, revision.id);
    if (result.data) setRevision(result.data);
  }, [client, post.ownerId, post.id, revision]);

  const save = async () => {
    setBusy(true);
    setError(null);
    if (isLive) {
      if (!revision) {
        setBusy(false);
        setError(labels.error(null));
        return;
      }
      const result = await updateRevision(client, post.ownerId, post.id, revision.id, { ...form.body(), expectedVersion: revision.version });
      setBusy(false);
      if (result.error || !result.data) {
        setError(labels.error(result.error));
        return;
      }
      setRevision(result.data);
      form.reset(seedFrom(result.data, language));
      setNotice(labels.translate('revisionPending'));
      await onChanged();
      return;
    }
    const result = await updateAd(client, post.ownerId, post.id, { ...form.body(), expectedVersion: post.version });
    setBusy(false);
    if (result.error || !result.data) {
      setError(labels.error(result.error));
      return;
    }
    form.reset(seedFrom(result.data, language));
    setNotice(labels.translate('saved'));
    await onChanged();
  };

  const cancel = async () => {
    if (!revision) return;
    setConfirmCancel(false);
    setBusy(true);
    const result = await cancelRevision(client, post.ownerId, post.id, revision.id, revision.version);
    setBusy(false);
    if (result.error) {
      setError(labels.error(result.error));
      return;
    }
    setRevision(null);
    setNotice(labels.translate('revisionCancelled'));
    await onChanged();
  };

  const photos = usePhotoManager({
    mode: 'immediate',
    maxFiles: limits?.max ?? DEFAULT_MAX_PHOTOS,
    targetId: revision?.id,
    stored: (revision?.photos ?? []).map((photo: { id: string; url?: string | null; fileName: string; sizeBytes: number; altEn: string; altFr: string; isCover: boolean; status: string }) => ({
      id: photo.id, url: photo.url ?? null, fileName: photo.fileName, sizeBytes: photo.sizeBytes,
      altEn: photo.altEn, altFr: photo.altFr, isCover: photo.isCover, status: photo.status,
    })),
    upload: async (payload) => {
      if (!revision) return { error: labels.error(null) };
      const result = await addRevisionPhoto(client, post.ownerId, post.id, revision.id, { ...payload, expectedRevisionVersion: revision.version });
      return result.error || !result.data ? { error: result.error ?? labels.error(null) } : { id: result.data.id, url: result.data.url };
    },
    onUploaded: async () => { await refresh(); await onChanged(); },
    onRemoveStored: async (id) => {
      if (!revision) return 'error';
      const result = await removeRevisionPhoto(client, post.ownerId, post.id, revision.id, id, revision.version);
      if (result.error) return result.error;
      await refresh();
      await onChanged();
      return null;
    },
    onSetCoverStored: async (id) => {
      if (!revision) return 'error';
      const result = await updateRevisionPhoto(client, post.ownerId, post.id, revision.id, id, { expectedRevisionVersion: revision.version, isCover: true });
      if (result.error) return result.error;
      await refresh();
      return null;
    },
    onReorderStored: async (ids) => {
      if (!revision) return 'error';
      const result = await reorderRevisionPhotos(client, post.ownerId, post.id, revision.id, ids, revision.version);
      if (result.error) return result.error;
      await refresh();
      return null;
    },
    onUpdateAltStored: async (id, altEn, altFr) => {
      if (!revision) return 'error';
      const result = await updateRevisionPhoto(client, post.ownerId, post.id, revision.id, id, { expectedRevisionVersion: revision.version, altEn, altFr });
      if (result.error) return result.error;
      await refresh();
      return null;
    },
  });

  const attachReuse = async (ids: string[]) => {
    if (!revision) return 'error';
    const result = await attachRevisionPropertyPhotos(client, post.ownerId, post.id, revision.id, { propertyMediaIds: ids, expectedRevisionVersion: revision.version });
    return result.error ?? null;
  };


  return {
    labels, form, postPhotos,
    editable, isLive, revision, loading, busy, error, notice,
    dirty: form.dirty,
    save, cancel, confirmCancel, setConfirmCancel, photos, attachReuse,
    refresh,
    actions: isLive ? [] : (post.status === 'PAUSED' ? ['resume', 'remove'] : post.status === 'DRAFT' || post.status === 'CHANGES_REQUESTED' ? ['submit', 'remove'] : ['remove']),
    run: async (action: 'submit' | 'pause' | 'resume' | 'renew' | 'remove') => {
      const result = await runPostAction(client, post.ownerId, post.id, action, post.version);
      if (result.error) setError(labels.error(result.error));
      await onChanged();
    },
  };
};

export type PostEditFormView = ReturnType<typeof usePostEditForm>;
