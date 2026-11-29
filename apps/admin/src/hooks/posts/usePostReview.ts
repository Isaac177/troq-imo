import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { decidePost, getPost } from '@/services/posts/posts.api';
import type { PostDetail } from '@/types/posts/posts';
import { usePostLabels } from '@/hooks/posts/usePostLabels';

const DECISIONS = ['APPROVED', 'CHANGES_REQUESTED', 'REJECTED'];
const REASONS = ['CONTENT_INCOMPLETE', 'MEDIA_UNSUITABLE', 'PRICE_UNREALISTIC', 'WRONG_CATEGORY', 'DUPLICATE', 'PROHIBITED_ITEM', 'OTHER'];

type Props = { offerId: string | null; onChanged: () => void; onClose: () => void };

export const usePostReview = ({ offerId, onChanged, onClose }: Props) => {
  const labels = usePostLabels();
  const { client } = useSession();
  const [post, setPost] = useState<PostDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [decision, setDecision] = useState('');
  const [reason, setReason] = useState('');
  const [guidance, setGuidance] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setPost(null);
    setError(null);
    setDecision('');
    setReason('');
    setGuidance('');
    if (!offerId) return;
    let active = true;
    setLoading(true);
    void getPost(client, offerId).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error || !result.data) {
        setError(labels.error(result.error));
        return;
      }
      setPost(result.data);
    });
    return () => {
      active = false;
    };
  }, [client, offerId]);

  const needsReason = decision === 'REJECTED' || decision === 'CHANGES_REQUESTED';
  const canDecide = post?.status === 'PENDING';
  const ready = Boolean(decision) && (!needsReason || Boolean(reason));

  const submit = async () => {
    if (!post || !ready) return;
    setBusy(true);
    setError(null);
    const result = await decidePost(client, post.id, {
      decision,
      expectedVersion: post.version,
      reasonCode: needsReason ? reason : null,
      guidance: needsReason && guidance.trim() ? guidance.trim() : null,
    });
    setBusy(false);
    if (result.error) {
      setError(labels.error(result.error));
      return;
    }
    onChanged();
    onClose();
  };

  return {
    labels,
    post,
    loading,
    error,
    decision,
    setDecision: (value: string) => {
      setDecision(value);
      setReason('');
    },
    reason,
    setReason,
    guidance,
    setGuidance,
    busy,
    needsReason,
    canDecide,
    ready,
    submit,
    decisionOptions: DECISIONS.map((value) => ({ value, label: labels.t(`decisions.${value}`) })),
    reasonOptions: REASONS.map((value) => ({ value, label: labels.reason(value) })),
    heading: post ? labels.title(post) || labels.propertyName(post) : '',
  };
};

export type PostReviewView = ReturnType<typeof usePostReview>;
