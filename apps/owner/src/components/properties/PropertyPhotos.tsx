import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { ArrowDown, ArrowUp, ImagePlus, Star, Trash2 } from 'lucide-react';
import { Button, ConfirmDialog, Dialog, Skeleton } from '@mungini/ui-web';
import BatchUploadPanel from '@/components/media/BatchUploadPanel';
import { usePropertyMedia } from '@/hooks/properties/usePropertyMedia';

type Props = { propertyId: string; onChanged: () => void };

export default function PropertyPhotos({ propertyId, onChanged }: Props) {
  const view = usePropertyMedia(propertyId, onChanged);

  return (
    <div className="border-t border-border pt-3">
      <div className="flex items-center justify-between gap-2">
        <p className={cn(textTones.identity, 'text-body font-semibold')}>{view.labels.propertyMedia}</p>
        <Button size="sm" variant="outline" icon={<ImagePlus />} collapseLabel aria-label={view.labels.addPhoto} title={view.labels.addPhoto} onClick={view.openUpload}>{view.labels.addPhoto}</Button>
      </div>
      {view.error ? <p role="alert" className="mt-2 text-label text-destructive">{view.error}</p> : null}
      {view.notice ? <p role="status" className="mt-2 text-label text-muted-foreground">{view.notice}</p> : null}
      {view.loading ? <div className="mt-2 space-y-2"><Skeleton shape="line" /><Skeleton shape="block" /></div> : null}
      {!view.loading && view.media.length === 0 ? <p className="mt-2 text-label text-muted-foreground">{view.labels.noPhotos}</p> : null}
      <ul className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {view.media.map((photo, index) => (
          <li key={photo.id} className="flex flex-col gap-2 rounded-md bg-muted/30 p-2">
            <div className="relative">
              {photo.url ? <img src={photo.url} alt={view.altFor(photo)} className="h-32 w-full rounded-md object-cover" /> : <div className="flex h-32 w-full items-center justify-center rounded-md bg-muted text-label text-muted-foreground">{photo.fileName}</div>}
              {photo.isCover ? <span className={cn(textTones.identity, 'absolute left-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-micro font-medium')}>{view.labels.cover}</span> : null}
            </div>
            <p className="truncate text-label text-muted-foreground">{view.altFor(photo)}</p>
            {photo.status !== 'READY' ? <p className="text-label text-muted-foreground">{view.statusLabel(photo.status)}</p> : null}
            <div className="flex flex-wrap gap-1">
              {!photo.isCover ? <Button size="sm" variant="outline" icon={<Star />} aria-label={view.labels.setCover} title={view.labels.setCover} onClick={() => void view.setCoverPhoto(photo)}>{view.labels.setCover}</Button> : null}
              <Button size="sm" variant="ghost" disabled={index === 0} aria-label={view.labels.moveUp} title={view.labels.moveUp} onClick={() => void view.move(photo, -1)}><ArrowUp /></Button>
              <Button size="sm" variant="ghost" disabled={index === view.media.length - 1} aria-label={view.labels.moveDown} title={view.labels.moveDown} onClick={() => void view.move(photo, 1)}><ArrowDown /></Button>
              <Button size="sm" variant="outlineDanger" icon={<Trash2 />} aria-label={view.labels.removePhoto} title={view.labels.removePhoto} onClick={() => view.setRemoveTarget(photo)}>{view.labels.removePhoto}</Button>
            </div>
          </li>
        ))}
      </ul>

      <Dialog
        open={view.open}
        onOpenChange={view.setOpen}
        title={view.labels.addPhoto}
        footer={<div className="flex justify-end"><Button variant="outline" disabled={view.batch.running} onClick={() => view.setOpen(false)}>{view.labels.dismiss}</Button></div>}
      >
        <BatchUploadPanel
          view={view.batch}
          labels={{
            choose: view.labels.choosePhotos, start: view.labels.startUpload, retry: view.labels.retryFailed, remove: view.labels.removePhoto,
            progress: `${view.batch.done} / ${view.batch.total}`, altEn: view.labels.photoAltEn, altFr: view.labels.photoAltFr,
            pending: view.labels.uploadPending, uploading: view.labels.uploadUploading, done: view.labels.uploadDone, failed: view.labels.uploadFailed,
          }}
        />
      </Dialog>

      <ConfirmDialog
        open={view.removeTarget !== null}
        onOpenChange={(open) => (open ? undefined : view.setRemoveTarget(null))}
        title={view.labels.confirmRemoveTitle}
        description={view.labels.confirmRemoveBody}
        confirmLabel={view.labels.removePhoto}
        cancelLabel={view.labels.dismiss}
        destructive
        loading={view.busy}
        onConfirm={() => void view.confirmRemove()}
      />
    </div>
  );
}
