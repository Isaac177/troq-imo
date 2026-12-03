import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { haptic } from '@mungini/ui-native';
import { useHostLabels } from '@/hooks/host/useHostLabels';
import { useListingForm } from '@/hooks/host/useListingForm';
import { usePostPhotos, defaultMaxPhotos } from '@/hooks/host/usePostPhotos';
import { useListingFields } from '@/hooks/host/useListingFields';
import { usePostRevision } from '@/hooks/host/usePostRevision';
import { usePostReview } from '@/hooks/host/usePostReview';
import { createPost, getPost, updatePost } from '@/services/host/posts.api';
import type { HostPost } from '@/types/host/posts';
import { emptySeed, seedFrom } from '@/types/host/listingForm';

export type EditorStep = 'details' | 'photos' | 'review';

type Props = { ownerId: string; listingId: string | null; onClose: () => void; onSubmitted: () => void };

const editableStatuses = ['DRAFT', 'CHANGES_REQUESTED', 'PAUSED'];

export const usePostEditor = ({ ownerId, listingId, onClose, onSubmitted }: Props) => {
  const { client } = useSession();
  const { t } = useTranslation('mobileHost');
  const { t: tCommon } = useTranslation('common');
  const labels = useHostLabels();
  const language = labels.language.startsWith('fr') ? 'fr' : 'en';
  const form = useListingForm({ seed: emptySeed(language) });
  const fields = useListingFields(form);
  const [post, setPost] = useState<HostPost | null>(null);
  const [step, setStep] = useState<EditorStep>('details');
  const [loading, setLoading] = useState(listingId !== null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [leaveOpen, setLeaveOpen] = useState(false);

  const applyPost = useCallback(
    (next: HostPost) => {
      setPost(next);
      form.reset(seedFrom(next, language));
    },
    [form.reset, language],
  );

  useEffect(() => {
    if (!listingId) return;
    let live = true;
    setLoading(true);
    void getPost(client, ownerId, listingId).then((result) => {
      if (!live) return;
      if (result.data) applyPost(result.data);
      else setFailed(true);
      setLoading(false);
    });
    return () => {
      live = false;
    };
  }, [client, ownerId, listingId]);

  const reloadPost = useCallback(async () => {
    if (!post) return;
    const result = await getPost(client, ownerId, post.id);
    if (result.data) setPost(result.data);
  }, [client, ownerId, post?.id]);

  const revision = usePostRevision({ ownerId, post, onLoaded: (loaded) => form.reset(seedFrom(loaded, language)) });
  const [notice, setNotice] = useState<string | null>(null);

  const rules = form.catalog.rules;
  const photos = usePostPhotos({
    ownerId,
    target: post ? { listingId: post.id, version: revision.revision?.version ?? post.version, ...(revision.revision ? { revisionId: revision.revision.id } : {}) } : null,
    min: rules?.photosMin ?? 0,
    max: rules?.photosMax ?? defaultMaxPhotos,
    onChanged: async () => {
      await reloadPost();
      await revision.refresh();
    },
  });
  const review = usePostReview({ ownerId, post, active: step === 'review', onSubmitted: (next) => { setPost(next); onSubmitted(); } });

  const save = async () => {
    if (!form.ready) {
      setError(t('editor.missingTitle'));
      return;
    }
    setBusy(true);
    setError(null);
    if (revision.live) {
      const saved = await revision.save(form.body());
      setBusy(false);
      if (!saved) {
        void haptic.failure();
        return;
      }
      void haptic.confirm();
      form.reset(seedFrom(saved, language));
      setNotice(t('detail.pendingRevision'));
      setStep('photos');
      return;
    }
    const result = post
      ? await updatePost(client, ownerId, post.id, { ...form.body(), expectedVersion: post.version })
      : await createPost(client, ownerId, form.createBody());
    setBusy(false);
    if (result.error || !result.data) {
      void haptic.failure();
      setError(labels.error(result.error));
      return;
    }
    void haptic.confirm();
    applyPost(result.data);
    setStep('photos');
  };

  const requestClose = () => {
    if (form.dirty) setLeaveOpen(true);
    else onClose();
  };

  const editable = post === null || revision.live || editableStatuses.includes(post.status);

  const cancelRevision = async () => {
    if (await revision.cancel()) onClose();
  };

  return {
    t,
    back: tCommon('back'),
    close: tCommon('close'),
    labels,
    form,
    fields,
    post,
    step,
    setStep,
    loading: loading || revision.loading,
    failed,
    busy,
    error: error ?? revision.error,
    editable,
    photos,
    review,
    revision,
    notice,
    cancelRevision: () => void cancelRevision(),
    save,
    leaveOpen,
    stayOpen: () => setLeaveOpen(false),
    requestClose,
    forceClose: onClose,
    title: listingId ? t('editor.editTitle') : t('editor.newTitle'),
    stepItems: [
      { value: 'details', label: t('steps.details') },
      { value: 'photos', label: t('steps.photos') },
      ...(revision.live ? [] : [{ value: 'review', label: t('steps.review') }]),
    ],
    changeStep: (value: string) => {
      if (value !== 'details' && !post) return;
      setStep(value as EditorStep);
    },
  };
};

export type PostEditorView = ReturnType<typeof usePostEditor>;
