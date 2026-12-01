import { useBulkRunner } from '@/hooks/bulk/useBulkRunner';
import { useBulkSelection } from '@/hooks/bulk/useBulkSelection';
import type { BulkLayerView, BulkSetup } from '@/types/bulk/bulk';

type Props<Row> = { rows: Row[]; getId: (row: Row) => string; enabled: boolean; resetKey: string; setup: BulkSetup<Row>; reload: () => void };

export const useBulk = <Row,>({ rows, getId, enabled, resetKey, setup, reload }: Props<Row>) => {
  const picks = useBulkSelection(rows, getId, enabled, resetKey);
  const runner = useBulkRunner({
    chosen: picks.chosen,
    setup,
    onSettled: (succeeded) => {
      picks.remove(succeeded);
      reload();
    },
  });
  const layer: BulkLayerView = { count: picks.count, clear: picks.clear, actions: runner.actions, start: runner.start, dialog: runner.dialog };
  return { selection: picks.selection, layer };
};
