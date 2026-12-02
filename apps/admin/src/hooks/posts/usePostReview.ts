import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { formatNumber } from '@mungini/utils';
import { decidePost, decideRevision, getPost, getRevision } from '@/services/posts/posts.api';
import type { PostDetail, Revision } from '@/types/posts/posts';
import { usePostContent } from '@/hooks/posts/usePostContent';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import { MODERATION_REASONS } from '@/utils/posts/moderation';

const DECISIONS = ['APPROVED', 'CHANGES_REQUESTED', 'REJECTED'];
const REVISION_DECISIONS = ['APPROVED', 'REJECTED'];
const REASONS = MODERATION_REASONS;

type Props = { offerId: string | null };

export const usePostReview = ({ offerId }: Props) => {
  const labels = usePostLabels();
  const { client } = useSession();
  const [post, setPost] = useState<PostDetail | null>(null);
  const [revision, setRevision] = useState<Revision | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [decision, setDecision] = useState('');
  const [reason, setReason] = useState('');
  const [guidance, setGuidance] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    setPost(null);
    setRevision(null);
    setError(null);
    setDecision('');
    setReason('');
    setGuidance('');
    if (!offerId) return;
    let active = true;
    setLoading(true);
    void getPost(client, offerId).then(async (result) => {
      if (!active) return;
      if (result.error || !result.data) {
        setLoading(false);
        setError(labels.error(result.error));
        return;
      }
      setPost(result.data);
      if (result.data.pendingRevisionId) {
        const found = await getRevision(client, offerId, result.data.pendingRevisionId);
        if (active) setRevision(found.data);
      }
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [client, offerId, reloadKey]);

  const content = usePostContent(post);
  const isRevision = Boolean(revision);
  const needsReason = decision === 'REJECTED' || (!isRevision && decision === 'CHANGES_REQUESTED');
  const canDecide = isRevision || post?.status === 'PENDING';
  const ready = Boolean(decision) && (!needsReason || Boolean(reason));

  const submit = async () => {
    if (!post || !ready) return;
    setBusy(true);
    setError(null);
    const body = {
      decision,
      expectedVersion: revision ? revision.version : post.version,
      reasonCode: needsReason ? reason : null,
      guidance: needsReason && guidance.trim() ? guidance.trim() : null,
    };
    const result = revision
      ? await decideRevision(client, post.id, revision.id, body)
      : await decidePost(client, post.id, body);
    setBusy(false);
    if (result.error) {
      setError(labels.error(result.error));
      return;
    }
    setNotice(labels.t('decided'));
    setDecision('');
    setReason('');
    setGuidance('');
    setReloadKey((value) => value + 1);
  };

  const number = (value: unknown) => (typeof value === 'number' ? formatNumber(value, labels.language, value % 1 === 0 ? 0 : 2) : '');
  const attribute = (source: { attributes: unknown }, key: string) => (source.attributes as Record<string, unknown>)[key];
  const row = (key: string, label: string, live: string, proposed: string) => {
    const changed = live !== proposed;
    const tone = !changed ? 'text-foreground' : proposed === '' ? 'text-tone-problem' : live === '' ? 'text-success' : 'text-tone-attention';
    return { key, label, live, proposed, changed, tone };
  };
  const attributeRow = (key: string, label: string, name: string) => row(key, label, number(attribute(post as PostDetail, name)), number(attribute(revision as Revision, name)));
  const revisionRows = revision && post ? [
    row('title', labels.t('postTitle'), post.title, revision.title),
    row('description', labels.t('description'), post.description, revision.description),
    row('price', labels.t('price'), labels.price(post.price), labels.price(revision.price)),
    attributeRow('area', labels.t('area'), 'area_m2'),
    attributeRow('plotArea', labels.t('plotArea'), 'plot_area_m2'),
    attributeRow('bedrooms', labels.t('bedrooms'), 'bedrooms'),
    attributeRow('bathrooms', labels.t('bathrooms'), 'bathrooms'),
    attributeRow('rooms', labels.t('rooms'), 'rooms'),
    row('documentType', labels.t('documentType'), String(attribute(post, 'document_type') ?? ''), String(attribute(revision, 'document_type') ?? '')),
    row('photos', labels.t('photos'), formatNumber(post.photos.length, labels.language, 0), formatNumber(revision.photos.length, labels.language, 0)),
  ] : [];

  return {
    labels, post, content, revision, revisionRows, isRevision,
    loading, error, notice, decision,
    setDecision: (value: string) => {
      setDecision(value);
      setReason('');
    },
    reason, setReason, guidance, setGuidance, busy, needsReason, canDecide, ready, submit,
    decisionOptions: (isRevision ? REVISION_DECISIONS : DECISIONS).map((value) => ({ value, label: labels.t(`decisions.${value}`) })),
    reasonOptions: REASONS.map((value) => ({ value, label: labels.reason(value) })),
    heading: post ? labels.title(post) : '',
  };
};

export type PostReviewView = ReturnType<typeof usePostReview>;
