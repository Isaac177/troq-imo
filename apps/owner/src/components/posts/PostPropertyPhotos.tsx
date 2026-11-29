import { Button, Checkbox, Dialog, Skeleton } from '@mungini/ui-web';
import { usePostPropertyPhotos } from '@/hooks/posts/usePostPropertyPhotos';
import type { Post } from '@/types/posts/posts';

type Props = { post: Post; open: boolean; onOpenChange: (open: boolean) => void; onAttached: () => Promise<void> };

export default function PostPropertyPhotos({ post, open, onOpenChange, onAttached }: Props) {
  const view = usePostPropertyPhotos({ post, open, onAttached });
  const t = view.t;
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('selectPropertyPhotos')}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={view.busy} onClick={() => onOpenChange(false)}>{t('close')}</Button>
          <Button variant="primary" loading={view.busy} disabled={view.selected.length === 0} onClick={() => void view.attach().then((done) => { if (done) onOpenChange(false); })}>{t('attachPhotos')}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        {view.loading ? <Skeleton shape="block" /> : null}
        {!view.loading && view.photos.length === 0 ? <p className="text-label text-muted-foreground">{t('noPropertyPhotos')}</p> : null}
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {view.photos.map((photo) => (
            <li key={photo.id} className="flex flex-col gap-1 rounded-md bg-muted/30 p-2">
              {photo.url ? <img src={photo.url} alt={view.altFor(photo)} className="h-24 w-full rounded-md object-cover" /> : <div className="flex h-24 w-full items-center justify-center rounded-md bg-muted text-label text-muted-foreground">{photo.fileName}</div>}
              <Checkbox checked={view.selected.includes(photo.id)} onCheckedChange={() => view.toggle(photo.id)} label={view.altFor(photo)} />
            </li>
          ))}
        </ul>
      </div>
    </Dialog>
  );
}
