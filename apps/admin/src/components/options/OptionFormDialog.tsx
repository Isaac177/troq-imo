import { Button, Dialog, Input, SegmentedControl, Select } from '@mungini/ui-web';
import OptionParentFields from './OptionParentFields';
import { useOptionFormLabels } from '@/hooks/options/useOptionFormLabels';
import type { AdminOptionsView } from '@/hooks/options/useAdminOptions';
import { OPTION_STATUSES } from '@/types/options/options';

type Props = { view: AdminOptionsView };

export default function OptionFormDialog({ view }: Props) {
  const editor = view.editor;
  const labels = useOptionFormLabels(editor.isEdit);
  const draft = editor.draft;
  const code = editor.activeLocale;
  return (
    <Dialog
      open={editor.open}
      onOpenChange={(open) => (open ? undefined : editor.close())}
      title={labels.title}
      description={labels.description}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={editor.saving} onClick={editor.close}>{labels.f('cancel')}</Button>
          <Button loading={editor.saving} onClick={() => void editor.save()}>{labels.f('save')}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {editor.error ? <p role="alert" className="text-label text-destructive">{editor.error}</p> : null}
        {editor.locales.length > 1 ? (
          <SegmentedControl items={editor.locales.map((locale) => ({ value: locale, label: locale.toUpperCase() }))} value={code} onChange={editor.setActiveLocale} ariaLabel={labels.f('language')} size="sm" />
        ) : null}
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.f('label')}
          <Input value={draft.labels[code] ?? ''} onChange={(event) => editor.changeLabel(code, event.target.value)} maxLength={160} aria-label={labels.f('label')} />
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-label text-muted-foreground sm:col-span-2">
            {labels.f('code')}
            <Input value={draft.code} onChange={(event) => editor.changeCode(event.target.value)} readOnly={editor.isEdit} maxLength={64} aria-label={labels.f('code')} />
            <span className="text-label">{labels.codeHelp}</span>
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f('position')}
            <Input type="number" min={0} value={draft.position} onChange={(event) => editor.patch({ position: event.target.value })} aria-label={labels.f('position')} />
            <span className="text-label">{labels.f('positionHelp')}</span>
          </label>
          {editor.isEdit ? (
            <label className="flex flex-col gap-1 text-label text-muted-foreground">
              {labels.f('status')}
              <Select
                options={OPTION_STATUSES.map((status) => ({ value: status, label: labels.status(status) }))}
                value={draft.status}
                onValueChange={(value) => editor.patch({ status: value === 'RETIRED' ? 'RETIRED' : 'ACTIVE' })}
                ariaLabel={labels.f('status')}
              />
            </label>
          ) : null}
        </div>
        <OptionParentFields view={view} />
      </div>
    </Dialog>
  );
}
