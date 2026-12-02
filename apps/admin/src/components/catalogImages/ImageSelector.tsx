import { Trash2, Upload } from 'lucide-react';
import { Button } from '@mungini/ui-web';
import { amenityIcon } from '@/hooks/amenities/amenityIcons';
import { useImageSelector } from '@/hooks/catalogImages/useImageSelector';
import type { ImageDraft } from '@/types/catalogImages/catalogImages';

type Props = { draft: ImageDraft; icon: string; onPick: (file: File) => void; onDrop: () => void; disabled?: boolean };

export default function ImageSelector({ draft, icon, onPick, onDrop, disabled }: Props) {
  const selector = useImageSelector({ draft, onPick, onDrop });
  const Icon = amenityIcon(icon);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted/40 transition-colors duration-200 ease-in-out">
          {selector.shown ? (
            <img src={selector.shown} alt={selector.labels.previewAlt} className="size-full object-contain" />
          ) : (
            <Icon className="size-8 text-muted-foreground" aria-label={selector.labels.fallback} />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={disabled} onClick={selector.choose}>
            <Upload className="size-4" aria-hidden="true" />
            {selector.hasImage ? selector.labels.replace : selector.labels.upload}
          </Button>
          {selector.hasImage ? (
            <Button type="button" variant="outline" disabled={disabled} onClick={selector.remove} aria-label={selector.labels.remove} title={selector.labels.remove}>
              <Trash2 className="size-4" aria-hidden="true" />
            </Button>
          ) : null}
        </div>
        <input ref={selector.input} type="file" accept={selector.accept} onChange={selector.change} className="hidden" tabIndex={-1} aria-hidden="true" />
      </div>
      {selector.problem ? <p role="alert" className="text-label text-destructive">{selector.problem}</p> : null}
      <p className="text-label text-muted-foreground">{selector.labels.caption}</p>
    </div>
  );
}
