import { Button, Dialog, Input, Select } from '@mungini/ui-web';
import DefinitionBehaviorFields from './DefinitionBehaviorFields';
import DefinitionLabelFields from './DefinitionLabelFields';
import DefinitionTypeFields from './DefinitionTypeFields';
import { useDefinitionLabels } from '@/hooks/attributes/useDefinitionLabels';
import type { AdminDefinitionsView } from '@/hooks/attributes/useAdminDefinitions';
import { VALUE_TYPES } from '@/types/attributes/definitions';

type Props = { view: AdminDefinitionsView };

export default function DefinitionFormDialog({ view }: Props) {
  const labels = useDefinitionLabels();
  const editor = view.editor;
  const draft = editor.draft;
  return (
    <Dialog
      open={editor.open}
      onOpenChange={(open) => (open ? undefined : editor.close())}
      title={labels.f(editor.isEdit ? 'editTitle' : 'createTitle')}
      description={labels.f(editor.isEdit ? 'editDescription' : 'createDescription')}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={editor.saving} onClick={editor.close}>{labels.f('cancel')}</Button>
          <Button loading={editor.saving} disabled={editor.loading} onClick={() => void editor.save()}>{labels.f('save')}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {editor.error ? <p role="alert" className="text-label text-destructive">{editor.error}</p> : null}
        {editor.loading ? <p role="status" className="text-label text-muted-foreground">{labels.f('loading')}</p> : null}
        <DefinitionLabelFields editor={editor} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f('key')}
            <Input value={draft.key} onChange={(event) => editor.changeKey(event.target.value)} readOnly={editor.isEdit} maxLength={48} aria-label={labels.f('key')} />
            <span className="text-label">{labels.f(editor.isEdit ? 'keyLocked' : 'keyHelp')}</span>
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f('valueType')}
            <Select
              options={VALUE_TYPES.map((type) => ({ value: type, label: labels.type(type) }))}
              value={draft.valueType}
              onValueChange={editor.changeType}
              ariaLabel={labels.f('valueType')}
              disabled={editor.isEdit}
            />
            <span className="text-label">{labels.f(editor.isEdit ? 'valueTypeLocked' : 'valueTypeHelp')}</span>
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground sm:col-span-2">
            {labels.f('group')}
            <Select options={view.options.groups} value={draft.groupKey} onValueChange={(value) => editor.patch({ groupKey: value })} placeholder={labels.f('groupPlaceholder')} ariaLabel={labels.f('group')} />
          </label>
        </div>
        <DefinitionTypeFields editor={editor} options={view.options} />
        <DefinitionBehaviorFields editor={editor} />
      </div>
    </Dialog>
  );
}
