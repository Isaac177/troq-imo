import { cn, Button } from '@mungini/ui-web';
import { ImagePlus, UploadCloud } from 'lucide-react';
import { usePhotoDropZone } from '@/hooks/media/usePhotoDropZone';
import type { PhotoManagerLabels } from '@/types/media/media';

type Props = { labels: PhotoManagerLabels; disabled: boolean; onFiles: (files: File[]) => void };

export default function PhotoDropZone({ labels, disabled, onFiles }: Props) {
  const zone = usePhotoDropZone(disabled, onFiles);
  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label={labels.dropTitle}
      aria-disabled={disabled || undefined}
      onClick={zone.open}
      onKeyDown={zone.onKeyDown}
      onDrop={zone.onDrop}
      onDragOver={zone.onDragOver}
      onDragLeave={zone.onDragLeave}
      onPaste={zone.onPaste}
      className={cn(
        'flex w-full flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed px-3 py-6 text-center transition-colors duration-200 ease-in-out sm:py-8',
        zone.over ? 'border-primary bg-primary/5' : 'border-border bg-muted/20',
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        'motion-reduce:transition-none',
      )}
    >
      <UploadCloud className="size-6 text-muted-foreground" aria-hidden="true" />
      <p className="text-body font-medium text-foreground">{labels.dropTitle}</p>
      <p className="text-label text-muted-foreground">{labels.dropHint}</p>
      <p className="hidden text-label text-muted-foreground sm:block">{labels.dropRules}</p>
      <Button type="button" variant="outline" icon={<ImagePlus />} size="sm" disabled={disabled} className="mt-1 w-full sm:w-auto" onClick={(event) => { event.stopPropagation(); zone.open(); }}>
        {labels.choose}
      </Button>
      <input ref={zone.input} type="file" multiple accept="image/jpeg,image/png" className="sr-only" disabled={disabled} onChange={(event) => { zone.take(event.target.files); event.target.value = ''; }} />
    </div>
  );
}
