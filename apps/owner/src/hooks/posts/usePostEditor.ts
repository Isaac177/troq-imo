import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { runPostAction } from '@/services/posts/posts.api';
import type { Post, PostAction } from '@/types/posts/posts';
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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);

  useEffect(() => {
    setError(null);
  }, [post.id, post.version]);

  const editable = post.status === 'LIVE' || EDITABLE.includes(post.status);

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
    editable,
    busy,
    error,
    notice,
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
    kindLabel: labels.kind(post.listingType),
    conflict: post.conflictingOfferId ? { id: post.conflictingOfferId, kind: post.conflictingOfferKind ?? '', status: post.conflictingOfferStatus ?? '' } : null,
  };
};

export type PostEditorView = ReturnType<typeof usePostEditor>;
