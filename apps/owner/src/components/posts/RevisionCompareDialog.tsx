import { Button, Dialog, Num } from '@mungini/ui-web';
import type { useRevisionCompare } from '@/hooks/posts/useRevisionCompare';

type Props = { view: ReturnType<typeof useRevisionCompare> };

export default function RevisionCompareDialog({ view }: Props) {
  return (
    <Dialog
      open={view.open}
      onOpenChange={view.setOpen}
      title={view.labels.title}
      size="lg"
      footer={<Button variant="outline" onClick={() => view.setOpen(false)}>{view.labels.close}</Button>}
    >
      <div className="flex flex-col gap-2">
        <p className="text-label text-muted-foreground">{view.labels.changed}: <span className="text-tone-attention"><Num value={view.changed} /></span></p>
        {view.rows.map((row) => (
          <div key={row.key} className="grid grid-cols-1 gap-1 border-b border-border py-2 last:border-0 sm:grid-cols-[minmax(0,140px)_1fr_1fr] sm:gap-3">
            <p className="text-label text-muted-foreground">{row.label}</p>
            <div>
              <p className="text-micro text-muted-foreground sm:hidden">{view.labels.live}</p>
              <p className="whitespace-pre-line break-words text-body text-foreground">{row.live || '-'}</p>
            </div>
            <div>
              <p className="text-micro text-muted-foreground sm:hidden">{view.labels.proposed}</p>
              <p className={`whitespace-pre-line break-words text-body ${row.className}`}>{row.proposed || '-'}</p>
            </div>
          </div>
        ))}
      </div>
    </Dialog>
  );
}
