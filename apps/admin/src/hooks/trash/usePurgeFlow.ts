import { useState } from 'react';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { purgeTrash } from '@/services/trash/trash.api';
import type { PurgeReport, TrashItem } from '@/types/trash/trash';
import type { TrashLabels } from './useTrashLabels';

export const usePurgeFlow = (labels: TrashLabels, onDone: () => void) => {
  const { client } = useSession();
  const [target, setTarget] = useState<TrashItem | null>(null);
  const [report, setReport] = useState<PurgeReport | null>(null);
  const [reason, setReason] = useState('');
  const [previewing, setPreviewing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setTarget(null);
    setReport(null);
    setReason('');
    setError(null);
  };

  const open = async (item: TrashItem) => {
    setTarget(item);
    setReport(null);
    setError(null);
    setPreviewing(true);
    const result = await purgeTrash(client, item.kind, item.id, '', true).catch(() => null);
    setPreviewing(false);
    if (!result?.data) {
      setError(labels.error(result?.error ?? null));
      return;
    }
    setReport(result.data);
  };

  const confirm = async () => {
    if (!target) return;
    setBusy(true);
    const result = await purgeTrash(client, target.kind, target.id, reason.trim(), false).catch(() => null);
    setBusy(false);
    if (!result?.data) {
      setError(labels.error(result?.error ?? null));
      return;
    }
    toast({ title: labels.t('purged'), tone: 'success' });
    close();
    onDone();
  };

  return { target, report, reason, setReason, previewing, busy, error, open, close, confirm, ready: report !== null && !previewing && !busy };
};

export type PurgeFlow = ReturnType<typeof usePurgeFlow>;
