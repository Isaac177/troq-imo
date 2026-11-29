import { Dialog } from '@mungini/ui-web';
import PropertyCreateForm from '@/components/properties/PropertyCreateForm';
import type { PropertiesView } from '@/hooks/properties/useProperties';

type Props = { view: PropertiesView };

export default function PropertyCreateDialog({ view }: Props) {
  return (
    <Dialog open={view.createOpen} onOpenChange={view.setCreateOpen} title={view.labels.createProperty}>
      <PropertyCreateForm view={view} onCancel={() => view.setCreateOpen(false)} />
    </Dialog>
  );
}
