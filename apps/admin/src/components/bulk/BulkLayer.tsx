import BulkBar from '@/components/bulk/BulkBar';
import BulkDialog from '@/components/bulk/BulkDialog';
import type { BulkLayerView } from '@/types/bulk/bulk';

type Props = { layer: BulkLayerView };

export default function BulkLayer({ layer }: Props) {
  return (
    <>
      <BulkBar count={layer.count} onClear={layer.clear} actions={layer.actions} onAction={layer.start} />
      <BulkDialog view={layer.dialog} />
    </>
  );
}
