import { CheckCircle2, XCircle } from 'lucide-react';
import { useSession } from '@mungini/session';
import { useBulk } from '@/hooks/bulk/useBulk';
import { useBulkLabels } from '@/hooks/bulk/useBulkLabels';
import { decideReport } from '@/services/posts/posts.api';
import type { ReportQueueView } from '@/hooks/posts/useReportQueue';
import type { BulkSetup, BulkValues } from '@/types/bulk/bulk';
import type { ReportItem } from '@/types/posts/posts';

export const useReportsBulk = (view: ReportQueueView) => {
  const { client } = useSession();
  const labels = useBulkLabels();
  const decide = (status: string) => async (row: ReportItem, values: BulkValues) => (await decideReport(client, row.id, { status, note: values.note || null })).error;
  const setup: BulkSetup<ReportItem> = {
    noun: labels.noun('reports'),
    errorText: view.errorText,
    actions: [
      { key: 'reviewed', verb: labels.verb('markReviewed'), icon: CheckCircle2, tone: 'positive', fields: { note: { required: false } }, run: decide('REVIEWED') },
      { key: 'dismissed', verb: labels.verb('dismiss'), icon: XCircle, tone: 'attention', fields: { note: { required: false } }, run: decide('DISMISSED') },
    ],
  };
  return useBulk({ rows: view.rows, getId: (row) => row.id, enabled: view.status === 'OPEN', resetKey: `${view.status}|${view.reasonCode}`, setup, reload: view.reload });
};
