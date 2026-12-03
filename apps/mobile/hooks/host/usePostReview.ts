import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { haptic } from '@mungini/ui-native';
import { useHostLabels } from '@/hooks/host/useHostLabels';
import { getReadiness, runPostAction } from '@/services/host/posts.api';
import type { HostPost, HostReadiness } from '@/types/host/posts';

type Props = { ownerId: string; post: HostPost | null; active: boolean; onSubmitted: (post: HostPost) => void };

export const usePostReview = ({ ownerId, post, active, onSubmitted }: Props) => {
  const { client } = useSession();
  const { t } = useTranslation('mobileHost');
  const { t: tForm } = useTranslation('listingForm');
  const labels = useHostLabels();
  const [readiness, setReadiness] = useState<HostReadiness | null>(null);
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const version = post?.version ?? 0;
  const postId = post?.id ?? null;

  useEffect(() => {
    if (!active || !postId) return;
    let live = true;
    setChecking(true);
    void getReadiness(client, ownerId, postId).then((result) => {
      if (!live) return;
      setReadiness(result.data);
      setError(result.error ? labels.error(result.error) : null);
      setChecking(false);
    });
    return () => {
      live = false;
    };
  }, [client, ownerId, postId, active, version]);

  const submit = async () => {
    if (!post) return;
    setBusy(true);
    setError(null);
    const result = await runPostAction(client, ownerId, post.id, 'submit', post.version);
    setBusy(false);
    if (result.error || !result.data) {
      void haptic.failure();
      setError(labels.error(result.error));
      return;
    }
    void haptic.confirm();
    onSubmitted({ ...post, status: result.data.status, version: result.data.version });
  };

  const translateField = tForm as unknown as (key: string) => string;
  const fieldLabel = (code: string) => {
    const key = `fields.${code}`;
    const text = translateField(key);
    return text === key ? code : text;
  };

  return {
    readiness,
    checking,
    busy,
    error,
    ready: readiness?.ready === true,
    blocker: readiness?.blocker ? labels.error(readiness.blocker) : null,
    missing: (readiness?.missing ?? []).map(fieldLabel),
    submit: () => void submit(),
    canSubmit: readiness?.ready === true && !busy && post?.status !== 'PENDING',
    labels: {
      ready: t('review.ready'),
      blocked: t('review.blocked'),
      missing: t('review.missing'),
      submit: busy ? t('review.submitting') : t('review.submit'),
      checking: t('review.checking'),
    },
  };
};

export type PostReviewView = ReturnType<typeof usePostReview>;
