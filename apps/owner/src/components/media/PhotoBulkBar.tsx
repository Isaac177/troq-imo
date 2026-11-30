import { Button, Num } from '@mungini/ui-web';
import { X } from 'lucide-react';
import type { PhotoManagerView } from '@/types/media/media';

type Props = { view: PhotoManagerView };

export default function PhotoBulkBar({ view }: Props) {
  if (!view.selectionMode) return null;
  return (
    <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-2 rounded-card border border-border bg-background/95 px-2 py-2 shadow-sm backdrop-blur transition-all duration-200 ease-in-out sm:static sm:border-0 sm:bg-muted/30 sm:shadow-none">
      <p className="text-body text-foreground"><Num value={view.selected.length} /> {view.labels.selected}</p>
      <Button variant="outlineDanger" size="sm" icon={<X />} onClick={view.removeSelected}>{view.labels.removeSelected}</Button>
      <Button variant="ghost" size="sm" onClick={view.clearSelection}>{view.labels.clearSelection}</Button>
    </div>
  );
}
