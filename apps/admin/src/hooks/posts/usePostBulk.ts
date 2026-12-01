import { useState } from 'react';
import { useSession } from '@mungini/session';
import { formatNumber } from '@mungini/utils';
import { bulkDecidePosts } from '@/services/posts/posts.api';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import { BULK_CHUNK, MODERATION_REASONS, type BulkAction } from '@/utils/posts/moderation';

type Failure = { id: string; message: string };

const TITLE_KEY = { APPROVED: 'bulkConfirmApprove', CHANGES_REQUESTED: 'bulkConfirmChanges', REJECTED: 'bulkConfirmReject' } as const;
type Props = { chosen: ReadonlyMap<string, number>; onSettled: (succeeded: string[]) => void };

export const usePostBulk = ({ chosen, onSettled }: Props) => {
  const labels = usePostLabels();
  const { client } = useSession();
  const [action, setAction] = useState<BulkAction | null>(null);
  const [reason, setReason] = useState('');
  const [guidance, setGuidance] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(0);
  const [runTotal, setRunTotal] = useState(0);
  const [outcome, setOutcome] = useState<{ succeeded: number; failures: Failure[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fmt = (value: number) => formatNumber(value, labels.language);
  const needsReason = action === 'REJECTED' || action === 'CHANGES_REQUESTED';
  const total = chosen.size;

  const open = (next: BulkAction) => {
    setAction(next);
    setReason('');
    setGuidance('');
    setOutcome(null);
    setError(null);
    setDone(0);
  };

  const close = () => {
    if (busy) return;
    setAction(null);
  };

  const submit = async () => {
    if (!action) return;
    setBusy(true);
    setError(null);
    const entries = [...chosen.entries()];
    setRunTotal(entries.length);
    setDone(0);
    const succeeded: string[] = [];
    const failures: Failure[] = [];
    for (let start = 0; start < entries.length; start += BULK_CHUNK) {
      const slice = entries.slice(start, start + BULK_CHUNK);
      const result = await bulkDecidePosts(client, {
        decision: action,
        ...(needsReason ? { reasonCode: reason, ...(guidance.trim() ? { guidance: guidance.trim() } : {}) } : {}),
        offers: slice.map(([id, expectedVersion]) => ({ id, expectedVersion })),
      });
      if (result.error || !result.data) {
        setError(labels.error(result.error));
        break;
      }
      for (const item of result.data.items) {
        if (item.ok) succeeded.push(item.id);
        else failures.push({ id: item.id, message: labels.error(item.errorCode ?? null) });
      }
      setDone(Math.min(entries.length, start + slice.length));
    }
    setOutcome({ succeeded: succeeded.length, failures });
    setBusy(false);
    onSettled(succeeded);
  };

  return {
    labels,
    action,
    open,
    close,
    reason,
    setReason,
    guidance,
    setGuidance,
    needsReason,
    ready: !needsReason || reason !== '',
    busy,
    done,
    total,
    runTotal,
    progress: runTotal === 0 ? 0 : Math.round((done / runTotal) * 100),
    outcome,
    error,
    submit,
    text: {
      title: action ? labels.t(TITLE_KEY[action], { n: fmt(runTotal || chosen.size) }) : '',
      run: labels.t('bulkRun', { n: fmt(chosen.size) }),
      progress: labels.t('bulkProgress', { done: fmt(done), total: fmt(runTotal) }),
      succeeded: outcome ? labels.t('bulkSucceeded', { n: fmt(outcome.succeeded) }) : '',
      failed: outcome ? labels.t('bulkFailed', { n: fmt(outcome.failures.length) }) : '',
    },
    reasonOptions: MODERATION_REASONS.map((code) => ({ value: code, label: labels.reason(code) })),
  };
};
