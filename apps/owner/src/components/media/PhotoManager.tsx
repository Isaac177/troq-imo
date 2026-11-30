import { Button, Checkbox, Num } from '@mungini/ui-web';
import { Images, RotateCcw } from 'lucide-react';
import PhotoAltDialog from '@/components/media/PhotoAltDialog';
import PhotoBulkBar from '@/components/media/PhotoBulkBar';
import PhotoDropZone from '@/components/media/PhotoDropZone';
import PhotoGrid from '@/components/media/PhotoGrid';
import PropertyPhotoPicker from '@/components/media/PropertyPhotoPicker';
import type { PhotoManagerView } from '@/types/media/media';

type Reuse = { propertyId: string; attach: (propertyMediaIds: string[]) => Promise<string | null>; onAttached: () => Promise<void> | void };

type Props = { view: PhotoManagerView; disabled?: boolean; reuse?: Reuse };

export default function PhotoManager({ view, disabled = false, reuse }: Props) {
  const full = view.total >= view.limit;
  return (
    <div className="flex flex-col gap-3">
      {reuse ? (
        <div className="flex justify-end">
          <Button variant="outline" size="sm" icon={<Images />} onClick={() => view.setReuseOpen(true)}>{view.labels.reuse}</Button>
        </div>
      ) : null}
      <PhotoDropZone labels={view.labels} disabled={disabled || full} onFiles={view.addFiles} />
      {full ? <p className="text-label text-tone-attention">{view.labels.limitReached}</p> : null}
      {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {view.items.length > 0 ? <Checkbox checked={view.allSelected} onCheckedChange={(next) => (next ? view.selectAll() : view.clearSelection())} label={view.labels.selectAll} /> : null}
          {view.items.length > 0 ? <p className="text-label text-muted-foreground"><Num value={view.summary.done} /> / <Num value={view.summary.total} /> {view.labels.summary}</p> : null}
        </div>
        {view.summary.failed > 0 ? <Button variant="outlineCaution" size="sm" icon={<RotateCcw />} onClick={view.retryAll}>{view.labels.retryAll}</Button> : null}
      </div>
      <PhotoGrid view={view} />
      <PhotoBulkBar view={view} />
      <PhotoAltDialog view={view} />
      {reuse ? <PropertyPhotoPicker propertyId={reuse.propertyId} open={view.reuseOpen} onOpenChange={view.setReuseOpen} attach={reuse.attach} onAttached={reuse.onAttached} /> : null}
    </div>
  );
}
