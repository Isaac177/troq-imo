import { CheckCircle2, XCircle } from 'lucide-react';
import { useSession } from '@mungini/session';
import { useBulk } from '@/hooks/bulk/useBulk';
import { useBulkLabels } from '@/hooks/bulk/useBulkLabels';
import { decidePayment } from '@/services/plans/plans.api';
import type { usePayments } from '@/hooks/plans/usePayments';
import type { BulkSetup, BulkValues } from '@/types/bulk/bulk';

type View = ReturnType<typeof usePayments>;
type Row = View['rows'][number];

export const usePaymentsBulk = (view: View) => {
  const { client } = useSession();
  const labels = useBulkLabels();
  const decide = (decision: string, withReason: boolean) => async (row: Row, values: BulkValues) =>
    (await decidePayment(client, row.id, { decision, reasonCode: withReason ? values.reason : null, expectedVersion: row.version })).error;
  const setup: BulkSetup<Row> = {
    noun: labels.noun('payments'),
    errorText: view.errorText,
    actions: [
      { key: 'approve', verb: labels.verb('approve'), icon: CheckCircle2, tone: 'positive', fields: {}, run: decide('APPROVE', false) },
      { key: 'reject', verb: labels.verb('reject'), icon: XCircle, tone: 'problem', fields: { reason: { options: view.reasonOptions, required: true } }, run: decide('REJECT', true) },
    ],
  };
  return useBulk({ rows: view.rows, getId: (row) => row.id, enabled: view.status === 'PENDING', resetKey: view.status, setup, reload: view.reload });
};
