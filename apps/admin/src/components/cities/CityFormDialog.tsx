import { Button, Dialog, Input, Select, Switch } from '@mungini/ui-web';
import CityMapFields from './CityMapFields';
import { useCityFormLabels } from '@/hooks/cities/useCityFormLabels';
import type { CityEditor } from '@/hooks/cities/useCityEditor';

type Props = { view: { editor: CityEditor } };

export default function CityFormDialog({ view }: Props) {
  const editor = view.editor;
  const labels = useCityFormLabels(editor.draft.isEdit);
  const draft = editor.draft;
  const isEdit = draft.isEdit;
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
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f('nameEn')}
            <Input value={draft.nameEn} onChange={(event) => editor.changeNameEn(event.target.value)} maxLength={120} aria-label={labels.f('nameEn')} />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f('nameFr')}
            <Input value={draft.nameFr} onChange={(event) => editor.patch({ nameFr: event.target.value })} maxLength={120} aria-label={labels.f('nameFr')} />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f('code')}
            <Input value={draft.code} onChange={(event) => editor.changeCode(event.target.value)} readOnly={isEdit} maxLength={12} aria-label={labels.f('code')} />
            <span className="text-label">{labels.codeHelp}</span>
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f('country')}
            <Select options={labels.countryOptions} value={draft.countryCode} onValueChange={(value) => editor.patch({ countryCode: value })} ariaLabel={labels.f('country')} disabled={isEdit} />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f('timezone')}
            <Select options={labels.timezoneOptions} value={draft.timezone} onValueChange={(value) => editor.patch({ timezone: value })} ariaLabel={labels.f('timezone')} />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f('language')}
            <Select options={editor.languages.map(labels.languageOption)} value={draft.language} onValueChange={(value) => editor.patch({ language: value })} ariaLabel={labels.f('language')} />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f('position')}
            <Input type="number" min={0} value={draft.position} onChange={(event) => editor.patch({ position: event.target.value })} aria-label={labels.f('position')} />
            <span className="text-label">{labels.f('positionHelp')}</span>
          </label>
          <div className="flex items-center justify-between gap-3 text-body sm:self-start sm:pt-5">
            <span>{labels.f('active')}</span>
            <Switch checked={draft.active} onCheckedChange={(value) => editor.patch({ active: value })} ariaLabel={labels.f('active')} />
          </div>
        </div>
        <CityMapFields editor={editor} />
      </div>
    </Dialog>
  );
}
