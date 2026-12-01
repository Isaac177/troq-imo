import { CheckCircle2, XCircle } from 'lucide-react';
import { useMemo } from 'react';
import { useSession } from '@mungini/session';
import { adminApi } from '@/services/admin/admin.api';
import { useBulk } from '@/hooks/bulk/useBulk';
import { useBulkLabels } from '@/hooks/bulk/useBulkLabels';
import type { useApplications } from '@/hooks/applications/useApplications';
import type { BulkSetup, BulkValues } from '@/types/bulk/bulk';

type View = ReturnType<typeof useApplications>;
type Row = View['items'][number];

export const useApplicationsBulk = (view: View) => {
  const { client } = useSession();
  const api = useMemo(() => adminApi(client), [client]);
  const labels = useBulkLabels();
  const decide = (decision: string) => async (row: Row, values: BulkValues) => (await api.decide(row.id, decision, values.reason)).error;
  const options = (codes: string[]) => codes.map((value) => ({ value, label: view.labels.reasonLabel(value) }));
  const setup: BulkSetup<Row> = {
    noun: labels.noun('applications'),
    errorText: view.errorText,
    actions: [
      { key: 'approve', verb: labels.verb('approve'), icon: CheckCircle2, tone: 'positive', fields: { reason: { options: options(view.bulkReasons.approve), required: true } }, run: decide('APPROVE') },
      { key: 'reject', verb: labels.verb('reject'), icon: XCircle, tone: 'problem', fields: { reason: { options: options(view.bulkReasons.reject), required: true } }, run: decide('REJECT') },
    ],
  };
  return useBulk({ rows: view.items, getId: (row) => row.id, enabled: view.status === 'PENDING_REVIEW', resetKey: `${view.status}|${view.search}`, setup, reload: view.reload });
};
