import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { formatCdf, formatNumber } from '@mungini/utils';
import { decidePost, decideRevision, getPost, getRevision } from '@/services/posts/posts.api';
import type { PostDetail, Revision } from '@/types/posts/posts';
import { usePostContent } from '@/hooks/posts/usePostContent';
import { usePostLabels } from '@/hooks/posts/usePostLabels';

const DECISIONS = ['APPROVED', 'CHANGES_REQUESTED', 'REJECTED'];
const REVISION_DECISIONS = ['APPROVED', 'REJECTED'];
const REASONS = ['CONTENT_INCOMPLETE', 'MEDIA_UNSUITABLE', 'PRICE_UNREALISTIC', 'WRONG_CATEGORY', 'DUPLICATE', 'PROHIBITED_ITEM', 'OTHER'];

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

  const number = (value: number | null | undefined) => (value === null || value === undefined ? '' : formatNumber(value, labels.language, value % 1 === 0 ? 0 : 2));
  const price = (value: string | null | undefined, onRequest: boolean) => (onRequest ? labels.t('priceOnRequest') : formatCdf(value, labels.language, 0));
  const row = (key: string, label: string, live: string, proposed: string) => {
    const changed = live !== proposed;
    const tone = !changed ? 'text-foreground' : proposed === '' ? 'text-tone-problem' : live === '' ? 'text-success' : 'text-tone-attention';
    return { key, label, live, proposed, changed, tone };
  };
  const revisionRows = revision && post ? [
    row('titleEn', labels.t('titleEn'), post.titleEn, revision.titleEn),
    row('titleFr', labels.t('titleFr'), post.titleFr, revision.titleFr),
    row('descriptionEn', labels.t('descriptionEn'), post.descriptionEn, revision.descriptionEn),
    row('descriptionFr', labels.t('descriptionFr'), post.descriptionFr, revision.descriptionFr),
    row('price', labels.t('price'), price(post.price, post.priceOnRequest), price(revision.price, revision.priceOnRequest)),
    row('area', labels.t('area'), number(post.areaSqm), number(revision.areaSqm)),
    row('plotArea', labels.t('plotArea'), number(post.plotAreaSqm), number(revision.plotAreaSqm)),
    row('bedrooms', labels.t('bedrooms'), number(post.bedrooms), number(revision.bedrooms)),
    row('bathrooms', labels.t('bathrooms'), number(post.bathrooms), number(revision.bathrooms)),
    row('rooms', labels.t('rooms'), number(post.rooms), number(revision.rooms)),
    row('documentType', labels.t('documentType'), post.documentType ?? '', revision.documentType ?? ''),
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
    heading: post ? labels.title(post) || labels.propertyName(post) : '',
  };
};

export type PostReviewView = ReturnType<typeof usePostReview>;
