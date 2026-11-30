import { Building2, Camera, PencilLine, Trash2 } from 'lucide-react';
import { Button } from '@mungini/ui-web';

type Props = {
  title: string;
  meta: string;
  progress: number;
  progressLabel: string;
  photosLabel: string;
  updatedLabel: string;
  coverUrl: string | null;
  continueLabel: string;
  discardLabel: string;
  onOpen: () => void;
  onDiscard: () => void;
};

export default function DraftRow({ title, meta, progress, progressLabel, photosLabel, updatedLabel, coverUrl, continueLabel, discardLabel, onOpen, onDiscard }: Props) {
  return (
    <li className="flex items-center gap-2 px-3 py-3 transition-colors duration-200 ease-in-out hover:bg-muted/50 md:gap-3 md:px-4">
      <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-3 text-left">
        <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-muted-foreground md:size-16">
          {coverUrl ? <img src={coverUrl} alt="" className="size-full object-cover" /> : <Building2 className="size-5" aria-hidden="true" />}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="truncate text-body font-semibold text-foreground">{title}</span>
          {meta ? <span className="truncate text-label text-muted-foreground">{meta}</span> : null}
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-24 overflow-hidden rounded-full bg-muted sm:w-32" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label={progressLabel}>
              <span className="block h-full rounded-full bg-primary transition-[width] duration-300 ease-in-out" style={{ width: `${progress}%` }} />
            </span>
            <span className="text-label tabular-nums text-muted-foreground">{progressLabel}</span>
          </span>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-label text-muted-foreground">
            <span className="inline-flex items-center gap-1"><Camera className="size-3" aria-hidden="true" />{photosLabel}</span>
            <span className="tabular-nums">{updatedLabel}</span>
          </span>
        </span>
      </button>
      <div className="flex shrink-0 items-center gap-1">
        <Button variant="outline" size="sm" icon={<PencilLine />} collapseLabel aria-label={continueLabel} title={continueLabel} onClick={onOpen}>{continueLabel}</Button>
        <Button variant="ghostDanger" size="icon" aria-label={discardLabel} title={discardLabel} onClick={onDiscard}><Trash2 aria-hidden="true" /></Button>
      </div>
    </li>
  );
}
