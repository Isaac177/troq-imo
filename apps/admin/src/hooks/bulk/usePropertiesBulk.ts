import { CheckCircle2, PauseCircle } from 'lucide-react';
import { useSession } from '@mungini/session';
import { useBulk } from '@/hooks/bulk/useBulk';
import { useBulkLabels } from '@/hooks/bulk/useBulkLabels';
import { reinstateProperty, suspendProperty } from '@/services/properties/properties.api';
import type { useAdminProperties } from '@/hooks/properties/useAdminProperties';
import type { BulkSetup, BulkValues } from '@/types/bulk/bulk';

type View = ReturnType<typeof useAdminProperties>;
type Row = View['rows'][number];

export const usePropertiesBulk = (view: View) => {
  const { client } = useSession();
  const labels = useBulkLabels();
  const suspend = async (row: Row, values: BulkValues) => (await suspendProperty(client, row.id, row.version, values.reason)).error;
  const reinstate = async (row: Row) => (await reinstateProperty(client, row.id, row.version)).error;
  const setup: BulkSetup<Row> = {
    noun: labels.noun('properties'),
    errorText: view.errorText,
    actions: [
      { key: 'suspend', verb: labels.verb('suspend'), icon: PauseCircle, tone: 'problem', fields: { reason: { options: view.reasonOptions, required: true } }, run: suspend },
      { key: 'reinstate', verb: labels.verb('reinstate'), icon: CheckCircle2, tone: 'positive', fields: {}, run: reinstate },
    ],
  };
  return useBulk({ rows: view.rows, getId: (row) => row.id, enabled: true, resetKey: `${view.status}|${view.search}`, setup, reload: view.reload });
};
