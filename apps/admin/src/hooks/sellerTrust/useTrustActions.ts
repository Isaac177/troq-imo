import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { addStrike, revokeStrike, setLimit, setVerification } from '@/services/sellerTrust/sellerTrust.api';
import { newActionDraft, validateAction } from '@/utils/sellerTrust/trustActionDraft';
import { TRUST_ERROR_CODES, type TrustAction, type TrustActionDraft, type TrustSummary } from '@/types/sellerTrust/sellerTrust';

type Options = { ownerId: string | null; summary: TrustSummary | null; onChanged: () => void };

export const useTrustActions = ({ ownerId, summary, onChanged }: Options) => {
  const { t } = useTranslation('adminSellerTrust');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const [action, setAction] = useState<TrustAction | null>(null);
  const [draft, setDraft] = useState<TrustActionDraft>(() => newActionDraft('level', null));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const describe = (code: string | null) => translate(code && (TRUST_ERROR_CODES as readonly string[]).includes(code) ? `errors.${code}` : 'errors.generic');

  const open = (next: TrustAction) => {
    setError(null);
    setDraft(newActionDraft(next, summary));
    setAction(next);
  };

  const close = () => {
    setAction(null);
    setSaving(false);
    setError(null);
  };

  const patch = (changes: Partial<TrustActionDraft>) => setDraft((current) => ({ ...current, ...changes }));

  const send = (kind: TrustAction, id: string) => {
    const note = draft.note.trim();
    if (kind === 'level') return setVerification(client, id, draft.level, note);
    if (kind === 'strike') return addStrike(client, id, draft.reasonCode, note);
    return setLimit(client, id, Number(draft.days), note);
  };

  const submit = async () => {
    if (!action || !ownerId) return;
    const problem = validateAction(action, draft);
    if (problem) {
      setError(translate(`errors.${problem}`));
      return;
    }
    setSaving(true);
    setError(null);
    const result = await send(action, ownerId).catch(() => null);
    setSaving(false);
    if (!result?.data) {
      setError(describe(result?.error ?? null));
      return;
    }
    toast({ title: translate(`saved.${action}`), tone: 'success' });
    close();
    onChanged();
  };

  const clearLimit = async () => {
    if (!ownerId) return;
    setBusy(true);
    const result = await setLimit(client, ownerId, null, '').catch(() => null);
    setBusy(false);
    if (!result?.data) {
      toast({ title: describe(result?.error ?? null), tone: 'danger' });
      return;
    }
    toast({ title: translate('saved.cleared'), tone: 'success' });
    onChanged();
  };

  const confirmRevoke = async () => {
    if (!revoking) return;
    setBusy(true);
    const result = await revokeStrike(client, revoking).catch(() => null);
    setBusy(false);
    setRevoking(null);
    if (!result?.data) {
      toast({ title: describe(result?.error ?? null), tone: 'danger' });
      return;
    }
    toast({ title: translate('saved.revoked'), tone: 'success' });
    onChanged();
  };

  return { action, draft, saving, error, open, close, patch, submit, clearLimit, revoking, askRevoke: setRevoking, cancelRevoke: () => setRevoking(null), confirmRevoke, busy };
};

export type TrustActions = ReturnType<typeof useTrustActions>;
