import { Button, Dialog } from '@mungini/ui-web';
import TemplateFormFields from './TemplateFormFields';
import TemplateMediaSection from './TemplateMediaSection';
import type { AdminTemplateEditorView } from '@/hooks/catalog/useAdminTemplateEditor';

type Props = { view: AdminTemplateEditorView; onMediaChanged: () => void };

export default function TemplateEditorDialog({ view, onMediaChanged }: Props) {
  return (
    <Dialog
      open={view.open}
      onOpenChange={(open) => (open ? undefined : view.closeDialog())}
      title={view.target ? view.labels.editTitle : view.labels.createTitle}
      description={view.labels.formHint}
      size="lg"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={view.busy} onClick={view.closeDialog}>{view.labels.cancel}</Button>
          <Button variant="primary" loading={view.busy} disabled={!view.canSubmit} onClick={view.submit}>{view.labels.save}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {view.formError ? <p role="alert" className="text-label text-destructive">{view.formError}</p> : null}
        <TemplateFormFields view={view} />
        {view.target ? <TemplateMediaSection templateId={view.target.id} onChanged={onMediaChanged} /> : null}
      </div>
    </Dialog>
  );
}
