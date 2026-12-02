import { Button, Dialog, Input, Switch } from '@mungini/ui-web';
import ImageSelector from '@/components/catalogImages/ImageSelector';
import AmenityIconPicker from '@/components/amenities/AmenityIconPicker';
import PropertyTypeFieldsPicker from './PropertyTypeFieldsPicker';
import { usePropertyTypeFormLabels } from '@/hooks/propertyTypes/usePropertyTypeFormLabels';
import type { AdminPropertyTypesView } from '@/hooks/propertyTypes/useAdminPropertyTypes';

type Props = { view: AdminPropertyTypesView };

export default function PropertyTypeFormDialog({ view }: Props) {
  const editor = view.editor;
  const labels = usePropertyTypeFormLabels(editor.isEdit);
  const draft = editor.draft;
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
            <Input value={draft.nameEn} onChange={(event) => editor.patch({ nameEn: event.target.value })} maxLength={80} aria-label={labels.f('nameEn')} />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f('nameFr')}
            <Input value={draft.nameFr} onChange={(event) => editor.patch({ nameFr: event.target.value })} maxLength={80} aria-label={labels.f('nameFr')} />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f('order')}
            <Input type="number" value={draft.sortOrder} onChange={(event) => editor.patch({ sortOrder: event.target.value })} aria-label={labels.f('order')} />
            <span className="text-label">{labels.f('orderHelp')}</span>
          </label>
          <div className="flex items-center justify-between gap-3 text-body sm:self-start sm:pt-5">
            <span>{labels.f('active')}</span>
            <Switch checked={draft.active} onCheckedChange={(value) => editor.patch({ active: value })} ariaLabel={labels.f('active')} />
          </div>
        </div>
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.image}
          <ImageSelector draft={draft} icon={draft.icon} onPick={editor.pickFile} onDrop={editor.dropFile} disabled={editor.saving} />
        </div>
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.f('icon')}
          <AmenityIconPicker value={draft.icon} onChange={(icon) => editor.patch({ icon })} caption={labels.f('iconCaption')} searchLabel={labels.f('iconSearch')} emptyLabel={labels.f('iconEmpty')} />
        </div>
        <PropertyTypeFieldsPicker editor={editor} />
      </div>
    </Dialog>
  );
}
