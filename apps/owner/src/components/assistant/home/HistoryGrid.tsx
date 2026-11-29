import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { Button, ConfirmDialog, Skeleton } from '@mungini/ui-web';
import HistoryCard from '@/components/assistant/home/HistoryCard';
import type { AssistantHistoryView } from '@/hooks/assistant/useAssistantHistory';

type Props = { view: AssistantHistoryView };

export default function HistoryGrid({ view }: Props) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center gap-1">
        <h2 className="grow text-body font-semibold text-foreground">{view.labels.title}</h2>
        <Button variant="ghost" size="icon" icon={<RefreshCw className={view.loading ? 'animate-spin' : ''} />} aria-label={view.labels.refresh} title={view.labels.refresh} onClick={() => void view.refresh()} />
      </div>
      {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
      {view.loading && view.items.length === 0 ? <Skeleton shape="block" className="h-24" /> : null}
      {!view.loading && view.items.length === 0 && !view.error ? <p className="text-body text-muted-foreground">{view.labels.empty}</p> : null}
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {view.items.map((item, index) => <HistoryCard key={item.id} item={item} view={view} index={index} />)}
      </ul>
      {view.pages > 1 ? (
        <div className="flex items-center justify-end gap-2">
          <span className="text-label tabular-nums text-muted-foreground">{view.page} / {view.pages}</span>
          <Button variant="outline" size="icon" icon={<ChevronLeft />} disabled={!view.canPrevious} aria-label={view.labels.previous} title={view.labels.previous} onClick={view.previous} />
          <Button variant="outline" size="icon" icon={<ChevronRight />} disabled={!view.canNext} aria-label={view.labels.next} title={view.labels.next} onClick={view.next} />
        </div>
      ) : null}
      <ConfirmDialog open={view.forgetOpen} onOpenChange={(open) => (open ? undefined : view.cancelForget())} title={view.labels.forgetTitle} description={view.labels.forgetBody} confirmLabel={view.labels.forgetConfirm} destructive loading={view.forgetBusy} onConfirm={() => void view.confirmForget()} />
    </section>
  );
}
