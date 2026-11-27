import { Button, Dialog, Input, Select, Switch } from '@mungini/ui-web';
import AmenityIconPicker from './AmenityIconPicker';
import type { CatalogEditor } from '@/hooks/amenities/useCatalogEditor';

type Props = { editor: CatalogEditor; optionsError: string | null };

export default function AmenityFormDialog({ editor, optionsError }: Props) {
  return (
    <Dialog
      open={editor.amenityOpen}
      onOpenChange={(open) => (open ? undefined : editor.close())}
      title={editor.isEdit ? editor.labels.amenityEditTitle : editor.labels.amenityCreateTitle}
      description={editor.labels.amenityDescription}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={editor.saving} onClick={editor.close}>{editor.labels.cancel}</Button>
          <Button loading={editor.saving} disabled={editor.loading} onClick={() => void editor.save()}>{editor.labels.save}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        {editor.error ? <p role="alert" className="text-label text-destructive">{editor.error}</p> : null}
        {editor.loadError ? <p role="alert" className="text-label text-destructive">{editor.loadError}</p> : null}
        {editor.loading ? <p role="status" className="text-label text-muted-foreground">{editor.labels.loadingNames}</p> : null}
        {editor.isEdit ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {editor.labels.code}
            <Input value={editor.draft.code ?? ''} readOnly aria-label={editor.labels.code} />
            <span className="text-label">{editor.labels.codeHelp}</span>
          </label>
        ) : null}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {editor.labels.nameEn}
            <Input value={editor.draft.nameEn} onChange={(event) => editor.patch({ nameEn: event.target.value })} maxLength={80} aria-label={editor.labels.nameEn} disabled={editor.loading} />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {editor.labels.nameFr}
            <Input value={editor.draft.nameFr} onChange={(event) => editor.patch({ nameFr: event.target.value })} maxLength={80} aria-label={editor.labels.nameFr} disabled={editor.loading} />
          </label>
        </div>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {editor.labels.groupField}
          <Select options={editor.groupOptions} value={editor.draft.groupCode} onValueChange={(value) => editor.patch({ groupCode: value })} placeholder={editor.labels.groupPlaceholder} ariaLabel={editor.labels.groupField} disabled={editor.loading} />
        </label>
        {optionsError ? <p role="alert" className="text-label text-destructive">{optionsError}</p> : null}
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          {editor.labels.icon}
          <AmenityIconPicker value={editor.draft.icon} onChange={(icon) => editor.patch({ icon })} caption={editor.iconCaption} searchLabel={editor.labels.iconSearch} emptyLabel={editor.labels.iconEmpty} />
        </div>
        <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {editor.labels.order}
            <Input type="number" min={0} step={1} value={editor.draft.sortOrder} onChange={(event) => editor.patch({ sortOrder: event.target.value })} placeholder={editor.labels.orderPlaceholder} aria-label={editor.labels.order} disabled={editor.loading} />
            <span className="text-label">{editor.labels.orderHelp}</span>
          </label>
          <div className="flex items-center justify-between gap-3 py-1">
            <div>
              <p className="text-label text-muted-foreground">{editor.labels.active}</p>
              <p className="text-label text-muted-foreground">{editor.labels.activeHelp}</p>
            </div>
            <Switch checked={editor.draft.active} onCheckedChange={(active) => editor.patch({ active })} ariaLabel={editor.labels.active} disabled={editor.loading} />
          </div>
        </div>
      </div>
    </Dialog>
  );
}
