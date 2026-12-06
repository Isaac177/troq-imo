import { useState } from 'react';
import { ArchiveRestore, Trash2 } from 'lucide-react';
import { useSession } from '@mungini/session';
import { toast, type ActionItem } from '@mungini/ui-web';
import { useCityTimezone } from '@/hooks/assistantCredits/useCityTimezone';
import { restoreTrash } from '@/services/trash/trash.api';
import { TRASH_KINDS, type TrashItem } from '@/types/trash/trash';
import { usePurgeFlow } from './usePurgeFlow';
import { trashColumns } from './useTrashColumns';
import { useTrashLabels } from './useTrashLabels';
import { useTrashList } from './useTrashList';

export const useAdminTrash = () => {
  const labels = useTrashLabels();
  const t = labels.t;
  const { client, can } = useSession();
  const timezone = useCityTimezone();
  const list = useTrashList(labels);
  const purge = usePurgeFlow(labels, list.refresh);
  const [restoring, setRestoring] = useState<TrashItem | null>(null);
  const [busy, setBusy] = useState(false);

  const confirmRestore = async () => {
    if (!restoring) return;
    setBusy(true);
    const result = await restoreTrash(client, restoring.kind, restoring.id).catch(() => null);
    setBusy(false);
    if (!result?.data) {
      toast({ title: labels.error(result?.error ?? null), tone: 'danger' });
      return;
    }
    toast({ title: t('restored'), tone: 'success' });
    setRestoring(null);
    list.refresh();
  };

  const rowActions = (row: TrashItem): ActionItem[] => [
    ...(can('data.trash') ? [{ key: 'restore', label: t('actions.restore'), icon: <ArchiveRestore />, onSelect: () => setRestoring(row) }] : []),
    ...(can('data.purge') ? [{ key: 'purge', label: t('actions.purge'), icon: <Trash2 />, onSelect: () => void purge.open(row), destructive: true, separatorBefore: true }] : []),
  ];

  return {
    ...list,
    t,
    purge,
    restoring,
    busy,
    cancelRestore: () => setRestoring(null),
    confirmRestore,
    rowActions,
    columns: trashColumns(labels, timezone),
    kindOptions: [{ value: 'all', label: t('allKinds') }, ...TRASH_KINDS.map((value) => ({ value, label: t(`kinds.${value}`) }))],
    restoreBody: restoring ? t('restoreBody', { name: restoring.title }) : '',
  };
};

export type AdminTrashView = ReturnType<typeof useAdminTrash>;
