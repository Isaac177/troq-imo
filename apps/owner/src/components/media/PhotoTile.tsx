import { cn, Checkbox, IconTooltipButton } from '@mungini/ui-web';
import { CheckCircle2, ChevronLeft, ChevronRight, ImageOff, Loader2, Pencil, RotateCcw, Star, Trash2, TriangleAlert, X } from 'lucide-react';
import type { PhotoItem } from '@/utils/media/photoQueue';
import type { PhotoManagerLabels } from '@/types/media/media';

type Props = {
  item: PhotoItem;
  index: number;
  count: number;
  labels: PhotoManagerLabels;
  selected: boolean;
  onToggle: () => void;
  onRemove: () => void;
  onSetCover: () => void;
  onEditAlt: () => void;
  onMove: (delta: number) => void;
  onRetry: () => void;
  onCancel: () => void;
  onDragStart: () => void;
  onDrop: () => void;
};

const statusTone = (status: PhotoItem['status']) =>
  status === 'done' ? 'text-success' : status === 'failed' || status === 'invalid' ? 'text-destructive' : status === 'uploading' ? 'text-tone-place' : 'text-muted-foreground';

export default function PhotoTile({ item, index, count, labels, selected, onToggle, onRemove, onSetCover, onEditAlt, onMove, onRetry, onCancel, onDragStart, onDrop }: Props) {
  const status = item.status === 'waiting' ? labels.waiting : item.status === 'uploading' ? labels.uploading : item.status === 'done' ? labels.done : item.status === 'invalid' ? labels.invalid : labels.failed;
  return (
    <li className="flex min-w-0 flex-col gap-1">
      <div
        draggable={item.status === 'done'}
        onDragStart={onDragStart}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => { event.preventDefault(); onDrop(); }}
        className={cn('group relative aspect-square overflow-hidden rounded-md bg-muted transition-opacity duration-200 ease-in-out', selected && 'ring-2 ring-primary')}
      >
        {item.url ? <img src={item.url} alt={item.altEn || item.altFr || item.fileName} className="size-full object-cover" draggable={false} /> : <div className="flex size-full items-center justify-center"><ImageOff className="size-5 text-muted-foreground" aria-hidden="true" /></div>}
        <div className="absolute left-1 top-1 rounded bg-background/90 p-0.5" onClick={(event) => event.stopPropagation()}>
          <Checkbox checked={selected} onCheckedChange={onToggle} ariaLabel={labels.select} />
        </div>
        {item.isCover ? <span className="absolute right-1 top-1 rounded-full bg-background/90 px-2 py-0.5 text-micro font-medium text-tone-identity">{labels.cover}</span> : null}
        {item.status === 'uploading' ? (
          <div className="absolute inset-x-0 bottom-0 flex items-center gap-1 bg-background/85 px-2 py-1">
            <Loader2 className="size-3 animate-spin text-tone-place" aria-hidden="true" />
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full w-1/2 animate-pulse rounded-full bg-primary" /></div>
          </div>
        ) : null}
        {item.status === 'done' ? <CheckCircle2 className="absolute bottom-1 left-1 size-4 rounded-full bg-background/90 text-success" aria-label={labels.done} /> : null}
        {item.status === 'failed' ? <TriangleAlert className="absolute bottom-1 left-1 size-4 rounded-full bg-background/90 text-destructive" aria-label={labels.failed} /> : null}
        <div className="absolute inset-x-0 bottom-0 hidden items-center justify-center gap-0.5 bg-background/85 p-1 sm:group-hover:flex sm:group-focus-within:flex">
          {item.status === 'done' ? <IconTooltipButton icon={<Star />} label={labels.setCover} onClick={onSetCover} disabled={item.isCover} /> : null}
          {item.status === 'done' || item.status === 'failed' ? <IconTooltipButton icon={<Pencil />} label={labels.editAlt} onClick={onEditAlt} /> : null}
          {item.status === 'done' ? <IconTooltipButton icon={<ChevronLeft />} label={labels.moveLeft} onClick={() => onMove(-1)} disabled={index === 0} /> : null}
          {item.status === 'done' ? <IconTooltipButton icon={<ChevronRight />} label={labels.moveRight} onClick={() => onMove(1)} disabled={index === count - 1} /> : null}
          {item.status === 'waiting' ? <IconTooltipButton icon={<X />} label={labels.cancel} onClick={onCancel} /> : null}
          {item.status === 'failed' ? <IconTooltipButton icon={<RotateCcw />} label={labels.retry} onClick={onRetry} /> : null}
          <IconTooltipButton icon={<Trash2 />} label={labels.remove} variant="ghostDanger" onClick={onRemove} />
        </div>
      </div>
      <div className="flex items-center justify-between gap-1 sm:hidden">
        <span className={cn('truncate text-label', statusTone(item.status))}>{status}</span>
        <div className="flex shrink-0 items-center">
          {item.status === 'done' ? <IconTooltipButton icon={<Star />} label={labels.setCover} onClick={onSetCover} disabled={item.isCover} /> : null}
          {item.status === 'done' || item.status === 'failed' ? <IconTooltipButton icon={<Pencil />} label={labels.editAlt} onClick={onEditAlt} /> : null}
          {item.status === 'done' ? <IconTooltipButton icon={<ChevronLeft />} label={labels.moveLeft} onClick={() => onMove(-1)} disabled={index === 0} /> : null}
          {item.status === 'done' ? <IconTooltipButton icon={<ChevronRight />} label={labels.moveRight} onClick={() => onMove(1)} disabled={index === count - 1} /> : null}
          {item.status === 'failed' ? <IconTooltipButton icon={<RotateCcw />} label={labels.retry} onClick={onRetry} /> : null}
          <IconTooltipButton icon={<Trash2 />} label={labels.remove} variant="ghostDanger" onClick={onRemove} />
        </div>
      </div>
      {item.error ? <p role="alert" className="truncate text-micro text-destructive" title={item.error}>{item.error}</p> : null}
      {!item.error && item.status !== 'done' && item.status !== 'uploading' ? <p className="truncate text-micro text-muted-foreground sm:hidden">{status}</p> : null}
    </li>
  );
}
