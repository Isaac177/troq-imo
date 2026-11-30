import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { runPostAction, updateAd } from '@/services/posts/posts.api';
import { getProduct } from '@/services/product/product.api';
import type { ProductSummary } from '@/types/product/product';
import type { Post, PostAction } from '@/types/posts/posts';
import { fieldsBody, fieldsFromAd, usePostFields } from '@/hooks/posts/usePostFields';
import { usePostLabels } from '@/hooks/posts/usePostLabels';

type Props = { post: Post; onChanged: () => Promise<void> };

const EDITABLE = ['DRAFT', 'CHANGES_REQUESTED', 'PAUSED'];
const TONES = { LIVE: 'success', PENDING: 'warning', PAUSED: 'muted', DRAFT: 'muted', EXPIRED: 'muted', REMOVED: 'muted', REJECTED: 'danger', CHANGES_REQUESTED: 'warning' } as const;
const ACTIONS: Record<string, PostAction[]> = {
  DRAFT: ['submit', 'remove'],
  CHANGES_REQUESTED: ['submit', 'remove'],
  REJECTED: ['remove'],
  PENDING: ['remove'],
  LIVE: ['pause', 'remove'],
  PAUSED: ['resume', 'remove'],
  EXPIRED: ['renew', 'remove'],
};

export const usePostEditor = ({ post, onChanged }: Props) => {
  const labels = usePostLabels();
  const { client } = useSession();
  const fields = usePostFields(fieldsFromAd(post));
  const [product, setProduct] = useState<ProductSummary | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);

  useEffect(() => {
    fields.reset(fieldsFromAd(post));
    setError(null);
  }, [post.id, post.version]);

  useEffect(() => {
    let active = true;
    void getProduct(client).then((value) => {
      if (active) setProduct(value);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client]);

  const propertyType = product?.propertyTypes.find((item) => item.code === post.propertyType) ?? null;
  const editable = post.status === 'LIVE' || EDITABLE.includes(post.status);
  const dirty = JSON.stringify(fieldsFromAd(post)) !== JSON.stringify(fields.values);

  const save = async () => {
    setBusy(true);
    setError(null);
    const body = fieldsBody(fields.values);
    const result = await updateAd(client, post.ownerId, post.id, { ...body, expectedVersion: post.version });
    setBusy(false);
    if (result.error) {
      setError(labels.error(result.error));
      return;
    }
    setNotice(labels.translate('saved'));
    await onChanged();
  };

  const run = async (action: PostAction) => {
    setBusy(true);
    setError(null);
    setConfirmRemove(false);
    const result = await runPostAction(client, post.ownerId, post.id, action, post.version);
    setBusy(false);
    if (result.error) {
      setError(labels.error(result.error));
      await onChanged();
      return;
    }
    setNotice(labels.translate('actionDone'));
    await onChanged();
  };

  return {
    labels,
    fields,
    visible: (field: string) => Boolean(propertyType?.fields.includes(field)),
    editable,
    dirty,
    busy,
    error,
    notice,
    save,
    actions: ACTIONS[post.status] ?? [],
    run,
    requestAction: (action: PostAction) => (action === 'remove' ? setConfirmRemove(true) : void run(action)),
    confirmRemove,
    setConfirmRemove,
    guidance: post.moderationGuidance ?? '',
    reason: labels.reason(post.moderationReasonCode),
    heading: labels.title(post),
    statusLabel: labels.status(post.status),
    statusTone: TONES[post.status as keyof typeof TONES] ?? ('muted' as const),
    kindLabel: labels.kind(post.offerKind),
    conflict: post.conflictingOfferId ? { id: post.conflictingOfferId, kind: post.conflictingOfferKind ?? '', status: post.conflictingOfferStatus ?? '' } : null,
  };
};

export type PostEditorView = ReturnType<typeof usePostEditor>;
