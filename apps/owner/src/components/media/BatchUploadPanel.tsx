import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { CheckCircle2, ImagePlus, Loader2, Trash2, TriangleAlert } from 'lucide-react';
import { Button, Input } from '@mungini/ui-web';
import type { BatchUploadView } from '@/hooks/media/useBatchUpload';

type Labels = {
  choose: string; start: string; retry: string; remove: string; progress: string; altEn: string; altFr: string;
  pending: string; uploading: string; done: string; failed: string;
};

type Props = { view: BatchUploadView; labels: Labels };

export default function BatchUploadPanel({ view, labels }: Props) {
  const hasFailed = view.items.some((item) => item.status === 'error');
  return (
    <div className="flex flex-col gap-3">
      <Button asChild variant="outline" size="sm" className="self-start">
        <label>
          <ImagePlus aria-hidden="true" />
          {labels.choose}
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png"
            className="sr-only"
            disabled={view.running || view.total >= view.maxFiles}
            onChange={(event) => {
              view.add(Array.from(event.target.files ?? []));
              event.target.value = '';
            }}
          />
        </label>
      </Button>
      {view.total > 0 ? <p className="text-label text-muted-foreground">{labels.progress}</p> : null}
      <ul className="flex flex-col divide-y divide-border">
        {view.items.map((item) => (
          <li key={item.key} className="flex flex-col gap-2 py-2">
            <div className="flex items-center gap-2">
              {item.status === 'uploading' ? <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" aria-hidden="true" /> : null}
              {item.status === 'done' ? <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden="true" /> : null}
              {item.status === 'error' ? <TriangleAlert className="size-4 shrink-0 text-destructive" aria-hidden="true" /> : null}
              <span className={cn(textTones.identity, 'min-w-0 flex-1 truncate text-body')}>{item.file.name}</span>
              <span className="text-label text-muted-foreground">{item.status === 'pending' ? labels.pending : item.status === 'uploading' ? labels.uploading : item.status === 'done' ? labels.done : labels.failed}</span>
              {item.status !== 'uploading' && item.status !== 'done' ? <Button variant="ghostDanger" size="icon" icon={<Trash2 />} aria-label={labels.remove} title={labels.remove} onClick={() => view.remove(item.key)} /> : null}
            </div>
            {item.error ? <p role="alert" className="text-label text-destructive">{item.error}</p> : null}
            {item.status === 'pending' ? (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Input value={item.altEn} onChange={(event) => view.setAlt(item.key, 'altEn', event.target.value)} placeholder={labels.altEn} aria-label={labels.altEn} />
                <Input value={item.altFr} onChange={(event) => view.setAlt(item.key, 'altFr', event.target.value)} placeholder={labels.altFr} aria-label={labels.altFr} />
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      <Button variant="primary" size="sm" className="self-end" loading={view.running} disabled={!view.startable} onClick={() => void view.start()}>{hasFailed && view.done > 0 ? labels.retry : labels.start}</Button>
    </div>
  );
}
