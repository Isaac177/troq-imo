import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { formatCdf, formatNumber } from '@mungini/utils';
import { useTranslation } from '@mungini/i18n';
import { cancelRevision, getRevision, listRevisions } from '@/services/posts/revisions.api';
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

  const number = (value: number | null | undefined) => (value === null || value === undefined ? '' : formatNumber(value, i18n.language, value % 1 === 0 ? 0 : 2));
  const price = (value: string | null | undefined, onRequest: boolean) => (onRequest ? translate('priceOnRequest') : formatCdf(value, i18n.language, 0));
  const row = (key: string, label: string, live: string, proposed: string) => {
    const changed = live !== proposed;
    const tone: Tone = !changed ? 'neutral' : proposed === '' ? 'problem' : live === '' ? 'positive' : 'attention';
    return { key, label, live, proposed, changed, tone, className: TONES[tone] };
  };

  const rows = revision ? [
    row('titleEn', translate('titleEn'), post.titleEn, revision.titleEn),
    row('titleFr', translate('titleFr'), post.titleFr, revision.titleFr),
    row('descriptionEn', translate('descriptionEn'), post.descriptionEn, revision.descriptionEn),
    row('descriptionFr', translate('descriptionFr'), post.descriptionFr, revision.descriptionFr),
    row('price', translate('priceField'), price(post.price, post.priceOnRequest), price(revision.price, revision.priceOnRequest)),
    row('area', translate('area'), number(post.areaSqm), number(revision.areaSqm)),
    row('plotArea', translate('plotArea'), number(post.plotAreaSqm), number(revision.plotAreaSqm)),
    row('bedrooms', translate('bedrooms'), number(post.bedrooms), number(revision.bedrooms)),
    row('bathrooms', translate('bathrooms'), number(post.bathrooms), number(revision.bathrooms)),
    row('rooms', translate('rooms'), number(post.rooms), number(revision.rooms)),
    row('documentType', translate('documentType'), post.documentType ?? '', revision.documentType ?? ''),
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
