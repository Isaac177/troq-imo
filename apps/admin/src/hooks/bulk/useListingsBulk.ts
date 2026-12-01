import { CheckCircle2, MessageSquareWarning, XCircle } from 'lucide-react';
import { useSession } from '@mungini/session';
import { useBulk } from '@/hooks/bulk/useBulk';
import { useBulkLabels } from '@/hooks/bulk/useBulkLabels';
import { decideListing, getRevision } from '@/services/listings/listings.api';
import type { useListingQueue } from '@/hooks/listings/useListingQueue';
import type { BulkSetup, BulkValues } from '@/types/bulk/bulk';

type View = ReturnType<typeof useListingQueue>;
type Row = View['rows'][number];

export const useListingsBulk = (view: View) => {
  const { client } = useSession();
  const labels = useBulkLabels();
  const decide = (decision: string, withReason: boolean) => async (row: Row, values: BulkValues) => {
    const revision = await getRevision(client, row.revisionId);
    if (revision.error || !revision.data) return revision.error ?? 'REVISION_NOT_FOUND';
    const result = await decideListing(client, row.revisionId, {
      decision,
      reasonCodes: withReason ? [values.reason] : [],
      guidance: values.note || null,
      expectedVersion: revision.data.revision.version,
    });
    return result.error;
  };
  const reason = { options: view.reasonOptions, required: true };
  const setup: BulkSetup<Row> = {
    noun: labels.noun('listings'),
    errorText: view.errorText,
    actions: [
      { key: 'approve', verb: labels.verb('approve'), icon: CheckCircle2, tone: 'positive', fields: {}, run: decide('APPROVE', false) },
      { key: 'changes', verb: labels.verb('requestChanges'), icon: MessageSquareWarning, tone: 'attention', fields: { reason, note: { required: false } }, run: decide('REQUEST_CHANGES', true) },
      { key: 'reject', verb: labels.verb('reject'), icon: XCircle, tone: 'problem', fields: { reason, note: { required: false } }, run: decide('REJECT', true) },
    ],
  };
  return useBulk({ rows: view.rows, getId: (row) => row.revisionId, enabled: view.status === 'SUBMITTED', resetKey: view.status, setup, reload: view.onChanged });
};
