import { Button, Dialog, Input } from '@mungini/ui-web';
import type { AdminOptionSetsView } from '@/hooks/optionSets/useAdminOptionSets';

type Props = { view: AdminOptionSetsView };

export default function OptionSetFormDialog({ view }: Props) {
  const editor = view.editor;
  const labels = view.labels;
  return (
    <Dialog
      open={editor.open}
      onOpenChange={(open) => (open ? undefined : editor.close())}
      title={labels.createTitle}
      description={labels.createDescription}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={editor.saving} onClick={editor.close}>{labels.cancel}</Button>
          <Button loading={editor.saving} onClick={() => void editor.save()}>{labels.save}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {editor.error ? <p role="alert" className="text-label text-destructive">{editor.error}</p> : null}
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.key}
          <Input value={editor.keyValue} onChange={(event) => editor.changeKey(event.target.value)} maxLength={64} aria-label={labels.key} />
          <span className="text-label">{labels.keyHelp}</span>
        </label>
      </div>
    </Dialog>
  );
}
