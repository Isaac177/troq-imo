import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { formatNumber } from '@mungini/utils';
import { useTranslation } from '@mungini/i18n';
import { cancelRevision, getRevision, listRevisions } from '@/services/posts/revisions.api';
import { usePostFacts } from '@/hooks/posts/usePostFacts';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import type { Post } from '@/types/posts/posts';
import type { Revision } from '@/types/posts/revisions';

const TONES = { neutral: 'text-foreground', problem: 'text-tone-problem', positive: 'text-success', attention: 'text-tone-attention' } as const;
type Tone = keyof typeof TONES;

export const useRevisionCompare = (post: Post, onChanged: () => Promise<void>) => {
  const { t, i18n } = useTranslation('ownerPosts');
  const translate = t as unknown as (key: string) => string;
  const { client } = useSession();
  const [revision, setRevision] = useState<Revision | null>(null);
  const [rejected, setRejected] = useState<{ id: string; guidance?: string | null; reason?: string | null } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const labels = usePostLabels();
  const liveFacts = usePostFacts(post);
  const proposedFacts = usePostFacts(revision);

  useEffect(() => {
    setRejected(null);
    setError(null);
    if (!post.pendingRevisionId) {
      setRevision(null);
      let active = true;
      void listRevisions(client, post.ownerId, post.id).then((page) => {
        const found = page.data?.items.find((item: { id: string; status: string; decisionGuidance?: string | null; decisionReasonCode?: string | null }) => item.status === 'REJECTED');
        if (active && found) setRejected({ id: found.id, guidance: found.decisionGuidance ?? null, reason: found.decisionReasonCode ?? null });
      }).catch(() => undefined);
      return () => { active = false; };
    }
    let active = true;
    setLoading(true);
    void getRevision(client, post.ownerId, post.id, post.pendingRevisionId).then((result) => {
      if (!active) return;
      if (result.data) setRevision(result.data);
      else setError(result.error);
    }).catch(() => active && setError('INTERNAL_ERROR')).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [client, post.ownerId, post.id, post.pendingRevisionId]);

  const row = (key: string, label: string, live: string, proposed: string) => {
    const changed = live !== proposed;
    const tone: Tone = !changed ? 'neutral' : proposed === '' ? 'problem' : live === '' ? 'positive' : 'attention';
    return { key, label, live, proposed, changed, tone, className: TONES[tone] };
  };

  const factText = (facts: { key: string; value: string }[], key: string) => facts.find((fact) => fact.key === key)?.value ?? '';
  const factKeys = [...new Set([...liveFacts.facts, ...proposedFacts.facts].map((fact) => fact.key))];
  const factLabel = (key: string) => [...liveFacts.facts, ...proposedFacts.facts].find((fact) => fact.key === key)?.label ?? key;
  const rows = revision ? [
    row('title', translate('titleLabel'), post.title, revision.title),
    row('description', translate('descriptionLabel'), post.description, revision.description),
    row('price', translate('priceField'), labels.price(post.price), labels.price(revision.price)),
    ...factKeys.map((key) => row(key, factLabel(key), factText(liveFacts.facts, key), factText(proposedFacts.facts, key))),
    row('photos', translate('photos'), formatNumber(post.photoCount, i18n.language, 0), formatNumber(revision.photos.length, i18n.language, 0)),
  ] : [];
  const changed = rows.filter((entry) => entry.changed).length;

  const cancel = async () => {
    if (!revision) return;
    setConfirmCancel(false);
    setBusy(true);
    const result = await cancelRevision(client, post.ownerId, post.id, revision.id, revision.version);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setRevision(null);
    setOpen(false);
    await onChanged();
  };

  return {
    revision, rejected, loading, error, busy, open, setOpen, confirmCancel, setConfirmCancel, cancel, rows, changed,
    pending: Boolean(post.pendingRevisionId),
    labels: {
      title: translate('compareTitle'), live: translate('compareLive'), proposed: translate('compareProposed'),
      changed: translate('compareChanged'), nothing: translate('revisionEmpty'), cancel: translate('cancelRevision'),
      confirmTitle: translate('cancelRevisionConfirmTitle'), confirmBody: translate('cancelRevisionConfirmBody'),
      close: translate('close'), pending: translate('revisionPending'),
      draft: translate('revisionDraft'), rejected: translate('revisionRejected'),
      feedback: translate('revisionReason'),
      rejectedTitle: translate('revisionRejected'),
      editAgain: translate('edit'),
      reason: (code: string) => { const key = `reasons.${code}`; const text = translate(key); return text === key ? code : text; },
    },
  };
};
