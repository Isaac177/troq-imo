import { CheckCircle2, PauseCircle } from 'lucide-react';
import { useMemo } from 'react';
import { useSession } from '@mungini/session';
import { adminApi } from '@/services/admin/admin.api';
import { useBulk } from '@/hooks/bulk/useBulk';
import { useBulkLabels } from '@/hooks/bulk/useBulkLabels';
import type { useOwners } from '@/hooks/owners/useOwners';
import type { BulkSetup, BulkValues } from '@/types/bulk/bulk';

type View = ReturnType<typeof useOwners>;
type Row = View['items'][number];

export const useOwnersBulk = (view: View) => {
  const { client } = useSession();
  const api = useMemo(() => adminApi(client), [client]);
  const labels = useBulkLabels();
  const apply = (action: string) => async (row: Row, values: BulkValues) => (await api.setOwnerStatus(row.id, action, values.reason)).error;
  const options = (codes: string[]) => codes.map((value) => ({ value, label: view.labels.reasonLabel(value) }));
  const setup: BulkSetup<Row> = {
    noun: labels.noun('owners'),
    errorText: view.errorText,
    actions: [
      { key: 'suspend', verb: labels.verb('suspend'), icon: PauseCircle, tone: 'problem', fields: { reason: { options: options(view.bulkReasons.suspend), required: true } }, run: apply('SUSPEND') },
      { key: 'reinstate', verb: labels.verb('reactivate'), icon: CheckCircle2, tone: 'positive', fields: { reason: { options: options(view.bulkReasons.reinstate), required: true } }, run: apply('REINSTATE') },
    ],
  };
  return useBulk({ rows: view.items, getId: (row) => row.id, enabled: true, resetKey: `${view.status}|${view.search}`, setup, reload: view.reload });
};
