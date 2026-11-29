import { CheckCircle2, Loader2, Trash2, TriangleAlert } from 'lucide-react';
import { Button, Input } from '@mungini/ui-web';
import type { UploadItem } from '@/hooks/media/useBatchUpload';
import type { PropertyCreateView } from '@/hooks/properties/usePropertyCreate';

type Props = { view: PropertyCreateView; item: UploadItem };

export default function PropertyCreatePhotoTile({ view, item }: Props) {
  const preview = view.previewFor(item.key);
  const status = item.status === 'pending' ? view.labels.statusPending : item.status === 'uploading' ? view.labels.statusUploading : item.status === 'done' ? view.labels.statusDone : view.labels.statusFailed;
  return (
    <li className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start">
      {preview ? <img src={preview} alt={item.file.name} className="h-24 w-full shrink-0 rounded-md object-cover sm:w-32" /> : <div className="h-24 w-full shrink-0 rounded-md bg-muted sm:w-32" />}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-center gap-2">
          {item.status === 'uploading' ? <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" aria-hidden="true" /> : null}
          {item.status === 'done' ? <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden="true" /> : null}
          {item.status === 'error' ? <TriangleAlert className="size-4 shrink-0 text-destructive" aria-hidden="true" /> : null}
          <span className="min-w-0 flex-1 truncate text-body">{item.file.name}</span>
          <span className={item.status === 'done' ? 'text-label text-success' : item.status === 'error' ? 'text-label text-destructive' : 'text-label text-muted-foreground'}>{status}</span>
          {item.status !== 'uploading' && item.status !== 'done' ? <Button variant="ghostDanger" size="icon" icon={<Trash2 />} aria-label={view.labels.removePhoto} title={view.labels.removePhoto} onClick={() => view.photos.remove(item.key)} /> : null}
        </div>
        {item.error ? <p role="alert" className="text-label text-destructive">{item.error}</p> : null}
        {item.status === 'pending' || item.status === 'error' ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Input value={item.altEn} onChange={(event) => view.photos.setAlt(item.key, 'altEn', event.target.value)} placeholder={view.labels.altEn} aria-label={view.labels.altEn} />
            <Input value={item.altFr} onChange={(event) => view.photos.setAlt(item.key, 'altFr', event.target.value)} placeholder={view.labels.altFr} aria-label={view.labels.altFr} />
          </div>
        ) : null}
      </div>
    </li>
  );
}
