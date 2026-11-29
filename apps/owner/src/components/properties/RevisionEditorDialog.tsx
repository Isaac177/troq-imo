import { Button, Dialog } from '@mungini/ui-web';
import RevisionEditorForm from '@/components/properties/RevisionEditorForm';
import { useRevisionEditor } from '@/hooks/properties/useRevisionEditor';
import type { Revision } from '@/services/properties/properties.api';

type Props = { propertyId: string; revision: Revision | null; onSaved: (next: Revision) => void; onClose: () => void; onSubmitted: () => void };

export default function RevisionEditorDialog({ propertyId, revision, onSaved, onClose, onSubmitted }: Props) {
  const view = useRevisionEditor(propertyId, revision, onSaved, onSubmitted);
  return (
    <Dialog
      open={revision !== null}
      onOpenChange={(open) => (open ? undefined : onClose())}
      size="lg"
      title={revision ? `#${revision.revisionNumber}` : ''}
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" disabled={view.busy} onClick={onClose}>{view.labels.close}</Button>
          <Button variant="outline" loading={view.busy} onClick={() => void view.saveDraft()}>{view.labels.saveDraft}</Button>
          <Button variant="primary" loading={view.busy} disabled={!view.typeFields.ready} onClick={() => void view.saveAndSubmit()}>{view.labels.saveAndSubmit}</Button>
        </div>
      }
    >
      <RevisionEditorForm view={view} />
    </Dialog>
  );
}
