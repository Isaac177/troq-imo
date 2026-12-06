import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { softDelete } from '@/services/trash/trash.api';
import type { TrashKind } from '@/types/trash/trash';
import { useTrashLabels } from './useTrashLabels';

export const useMoveToTrash = (kind: TrashKind, id: string, name: string, backTo: string) => {
  const labels = useTrashLabels();
  const t = labels.t;
  const { client, can } = useSession();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const change = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setReason('');
      setError(null);
    }
  };

  const submit = async () => {
    setBusy(true);
    setError(null);
    const result = await softDelete(client, kind, id, reason.trim()).catch(() => null);
    setBusy(false);
    if (!result?.data) {
      setError(labels.error(result?.error ?? null));
      return;
    }
    toast({ title: t('move.done'), tone: 'success' });
    navigate(backTo);
  };

  return {
    t, allowed: can('data.trash'), open, change, reason, setReason, busy, error, submit: () => void submit(),
    ready: reason.trim().length > 0 && !busy, body: t('move.body', { name }),
  };
};

export type MoveToTrashView = ReturnType<typeof useMoveToTrash>;
