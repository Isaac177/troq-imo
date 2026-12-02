import { Button, Dialog, Input, Switch } from '@mungini/ui-web';
import RegionAliasField from './RegionAliasField';
import RegionPlaceFields from './RegionPlaceFields';
import { useRegionFormLabels } from '@/hooks/regions/useRegionFormLabels';
import type { AdminRegionsView } from '@/hooks/regions/useAdminRegions';

type Props = { view: AdminRegionsView };

export default function RegionFormDialog({ view }: Props) {
  const editor = view.editor;
  const labels = useRegionFormLabels(editor.isEdit);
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
        <RegionPlaceFields view={view} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f('nameEn')}
            <Input value={draft.nameEn} onChange={(event) => editor.changeNameEn(event.target.value)} maxLength={120} aria-label={labels.f('nameEn')} />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f('nameFr')}
            <Input value={draft.nameFr} onChange={(event) => editor.patch({ nameFr: event.target.value })} maxLength={120} aria-label={labels.f('nameFr')} />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground sm:col-span-2">
            {labels.f('slug')}
            <Input value={draft.slug} onChange={(event) => editor.changeSlug(event.target.value)} maxLength={80} aria-label={labels.f('slug')} />
            <span className="text-label">{labels.f('slugHelp')}</span>
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f('latitude')}
            <Input inputMode="decimal" value={draft.lat} onChange={(event) => editor.patch({ lat: event.target.value })} aria-label={labels.f('latitude')} />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f('longitude')}
            <Input inputMode="decimal" value={draft.lon} onChange={(event) => editor.patch({ lon: event.target.value })} aria-label={labels.f('longitude')} />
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
        <RegionAliasField editor={editor} />
      </div>
    </Dialog>
  );
}
