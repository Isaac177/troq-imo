import { CheckCircle2, XCircle } from 'lucide-react';
import { useSession } from '@mungini/session';
import { useBulk } from '@/hooks/bulk/useBulk';
import { useBulkLabels } from '@/hooks/bulk/useBulkLabels';
import { decideAssistantPurchase } from '@/services/assistantCredits/assistantCredits.api';
import type { useCreditPurchases } from '@/hooks/assistantCredits/useCreditPurchases';
import type { BulkSetup, BulkValues } from '@/types/bulk/bulk';

type View = ReturnType<typeof useCreditPurchases>;
type Row = View['rows'][number];

export const useCreditPurchasesBulk = (view: View) => {
  const { client } = useSession();
  const labels = useBulkLabels();
  const decide = (decision: string) => async (row: Row, values: BulkValues) =>
    (await decideAssistantPurchase(client, row.id, { decision, paymentRef: null, reason: decision === 'FAIL' ? values.note : null, expectedVersion: row.version })).error;
  const setup: BulkSetup<Row> = {
    noun: labels.noun('purchases'),
    errorText: view.errorText,
    actions: [
      { key: 'complete', verb: labels.verb('confirmPayment'), icon: CheckCircle2, tone: 'positive', fields: {}, run: decide('COMPLETE') },
      { key: 'fail', verb: labels.verb('markFailed'), icon: XCircle, tone: 'problem', fields: { note: { required: true } }, run: decide('FAIL') },
    ],
  };
  return useBulk({ rows: view.rows, getId: (row) => row.id, enabled: view.status === 'PENDING', resetKey: view.status, setup, reload: view.reload });
};
