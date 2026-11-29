import { ArrowDown, ArrowUp, ImagePlus, Star, Trash2 } from 'lucide-react';
import { Button, ConfirmDialog, Dialog, Input, Skeleton } from '@mungini/ui-web';
import { usePostPhotos } from '@/hooks/posts/usePostPhotos';
import type { Post } from '@/types/posts/posts';

type Props = { post: Post; onChanged: () => Promise<void> };

export default function PostPhotos({ post, onChanged }: Props) {
  const view = usePostPhotos({ post, onChanged });
  const t = view.t;

  return (
    <div className="border-t border-border pt-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-body font-semibold text-foreground">{t('photos')}</p>
        {view.editable ? <Button size="sm" variant="outline" icon={<ImagePlus />} collapseLabel aria-label={t('addPhoto')} title={t('addPhoto')} onClick={view.openUpload}>{t('addPhoto')}</Button> : null}
      </div>
      {view.error ? <p role="alert" className="mt-2 text-label text-destructive">{view.error}</p> : null}
      {view.notice ? <p role="status" className="mt-2 text-label text-muted-foreground">{view.notice}</p> : null}
      {view.loading && view.photos.length === 0 ? <div className="mt-2 space-y-2"><Skeleton shape="block" /></div> : null}
      {!view.loading && view.photos.length === 0 ? <p className="mt-2 text-label text-muted-foreground">{t('noPhotos')}</p> : null}
      <ul className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {view.photos.map((photo, index) => (
          <li key={photo.id} className="flex flex-col gap-2 rounded-md bg-muted/30 p-2">
            <div className="relative">
              {photo.url ? <img src={photo.url} alt={view.altFor(photo)} className="h-32 w-full rounded-md object-cover" /> : <div className="flex h-32 w-full items-center justify-center rounded-md bg-muted text-label text-muted-foreground">{photo.fileName}</div>}
              {photo.isCover ? <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-micro font-medium text-foreground">{t('cover')}</span> : null}
            </div>
            <p className="truncate text-label text-muted-foreground">{view.altFor(photo)}</p>
            {view.editable ? (
              <div className="flex flex-wrap gap-1">
                {!photo.isCover ? <Button size="sm" variant="outline" icon={<Star />} collapseLabel aria-label={t('setCover')} title={t('setCover')} onClick={() => void view.setCover(photo)}>{t('setCover')}</Button> : null}
                <Button size="sm" variant="ghost" disabled={index === 0} aria-label={t('moveUp')} title={t('moveUp')} onClick={() => void view.move(photo, -1)}><ArrowUp /></Button>
                <Button size="sm" variant="ghost" disabled={index === view.photos.length - 1} aria-label={t('moveDown')} title={t('moveDown')} onClick={() => void view.move(photo, 1)}><ArrowDown /></Button>
                <Button size="sm" variant="outline" icon={<Trash2 />} collapseLabel aria-label={t('removePhoto')} title={t('removePhoto')} onClick={() => view.setRemoveTarget(photo)}>{t('removePhoto')}</Button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>

      <Dialog
        open={view.open}
        onOpenChange={view.setOpen}
        title={t('addPhoto')}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" disabled={view.busy} onClick={() => view.setOpen(false)}>{t('close')}</Button>
            <Button variant="primary" loading={view.busy} disabled={!view.picked} onClick={() => void view.submit()}>{t('addPhoto')}</Button>
          </div>
        }
      >
        <div className="flex flex-col gap-3">
          {view.formError ? <p role="alert" className="text-label text-destructive">{view.formError}</p> : null}
          <Button asChild variant="outline" size="sm">
            <label>
              <ImagePlus aria-hidden="true" />
              {t('choosePhoto')}
              <input type="file" accept="image/jpeg,image/png" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; if (file) view.pickFile(file); }} />
            </label>
          </Button>
          {view.picked ? <p className="text-label text-muted-foreground">{view.picked.fileName}</p> : null}
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {t('photoAltEn')}
            <Input value={view.altEn} onChange={(event) => view.setAltEn(event.target.value)} aria-label={t('photoAltEn')} />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {t('photoAltFr')}
            <Input value={view.altFr} onChange={(event) => view.setAltFr(event.target.value)} aria-label={t('photoAltFr')} />
          </label>
        </div>
      </Dialog>

      <ConfirmDialog
        open={view.removeTarget !== null}
        onOpenChange={(open) => (open ? undefined : view.setRemoveTarget(null))}
        title={t('confirmRemovePhotoTitle')}
        description={t('confirmRemovePhotoBody')}
        confirmLabel={t('removePhoto')}
        cancelLabel={t('close')}
        destructive
        loading={view.busy}
        onConfirm={() => void view.confirmRemove()}
      />
    </div>
  );
}
