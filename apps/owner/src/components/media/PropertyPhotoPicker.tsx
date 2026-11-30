import { Button, Checkbox, Dialog, Skeleton } from '@mungini/ui-web';
import { usePropertyPhotoPicker } from '@/hooks/media/usePropertyPhotoPicker';

type Props = {
  propertyId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  attach: (propertyMediaIds: string[]) => Promise<string | null>;
  onAttached: () => Promise<void> | void;
};

export default function PropertyPhotoPicker({ propertyId, open, onOpenChange, attach, onAttached }: Props) {
  const view = usePropertyPhotoPicker({ propertyId, open, attach, onAttached: async () => { await onAttached(); onOpenChange(false); } });
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => { if (!view.busy) onOpenChange(next); }}
      title={view.labels.title}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={view.busy} onClick={() => onOpenChange(false)}>{view.labels.close}</Button>
          <Button variant="primary" loading={view.busy} disabled={view.selected.length === 0} onClick={() => void view.confirm()}>{view.labels.confirm}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        {view.loading ? <Skeleton shape="block" /> : null}
        {!view.loading && view.photos.length === 0 ? <p className="text-label text-muted-foreground">{view.labels.empty}</p> : null}
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
          {view.photos.map((photo) => (
            <li key={photo.id} className="relative aspect-square overflow-hidden rounded-md bg-muted">
              {photo.url ? <img src={photo.url} alt={view.altFor(photo)} className="size-full object-cover" /> : null}
              <div className="absolute left-1 top-1 rounded bg-background/90 p-0.5">
                <Checkbox checked={view.selected.includes(photo.id)} onCheckedChange={() => view.toggle(photo.id)} ariaLabel={view.altFor(photo)} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Dialog>
  );
}
