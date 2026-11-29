import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { Button, Dialog, Input } from '@mungini/ui-web';
import { useEvidence } from '@/hooks/assistant/useEvidence';
import type { AssistantEvidence } from '@/types/assistant/assistant';

type Props = { recordType: 'property' | 'offer'; recordId: string; preloaded?: AssistantEvidence[]; onChanged?: () => Promise<void> | void };

export default function EvidenceList(props: Props) {
  const view = useEvidence(props);
  if (view.items.length === 0 && !view.error) return null;
  return (
    <div className="flex flex-col gap-2">
      <p className="text-body font-semibold text-foreground">{view.labels.title}</p>
      <p className="text-label text-muted-foreground">{view.labels.note}</p>
      {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
      <ul className="flex flex-col divide-y divide-border">
        {view.items.map((item) => (
          <li key={item.id} className="flex flex-wrap items-start justify-between gap-2 py-2">
            <div className="min-w-0 flex-1">
              <p className="text-body font-medium text-foreground">{item.field}: <span className="tabular-nums">{item.value}</span></p>
              <p className="text-label text-muted-foreground">
                {item.source}
                {item.photos > 0 ? ` - ${view.labels.photos}: ${item.photos}` : ''}
                {item.confidence ? ` - ${view.labels.confidence} ${item.confidence}` : ''}
              </p>
              {item.detail ? <p className="text-label text-muted-foreground">{item.detail}</p> : null}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {item.needsConfirmation ? <Button size="sm" variant="outlinePositive" loading={view.busyId === item.id} onClick={() => void view.confirm(item.id)}>{view.labels.confirm}</Button> : null}
              {item.canReject ? <Button size="sm" variant="ghostDanger" onClick={() => view.openReject(item.id)}>{view.labels.reject}</Button> : null}
              {item.confirmed ? <span className="text-label text-muted-foreground">{view.labels.confirmed}</span> : null}
              {item.rejected ? <span className="text-label text-muted-foreground">{view.labels.rejectedFact}</span> : null}
              {item.replaced ? <span className="text-label text-muted-foreground">{view.labels.replacedFact}: {item.replacement}</span> : null}
            </div>
          </li>
        ))}
      </ul>
      <Dialog
        open={view.rejectOpen}
        onOpenChange={(open) => (open ? undefined : view.closeReject())}
        title={`${view.labels.rejectTitle}: ${view.rejectField}`}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" disabled={view.rejectBusy} onClick={view.closeReject}>{view.labels.cancel}</Button>
            {view.rejectCanClear ? <Button variant="outlineDanger" disabled={view.rejectBusy} onClick={() => void view.submitReject(true)}>{view.labels.clear}</Button> : null}
            <Button variant="primary" loading={view.rejectBusy} disabled={view.rejectNeedsValue && !view.replacement.trim()} onClick={() => void view.submitReject()}>{view.labels.reject}</Button>
          </div>
        }
      >
        <div className="flex flex-col gap-3">
          {view.rejectError ? <p role="alert" className="text-label text-destructive">{view.rejectError}</p> : null}
          <p className={cn(textTones.identity, 'text-body')}>{view.rejectNeedsValue ? view.labels.rejectBody : view.labels.rejectManualBody}</p>
          {view.rejectCanClear ? <p className="text-label text-muted-foreground">{view.labels.clearBody}</p> : null}
          {view.rejectNeedsValue ? (
            <label className="flex flex-col gap-1 text-label text-muted-foreground">
              {view.labels.replacement}
              <Input inputMode={view.rejectInputMode} value={view.replacement} onChange={(event) => view.setReplacement(event.target.value)} aria-label={view.labels.replacement} />
            </label>
          ) : null}
        </div>
      </Dialog>
    </div>
  );
}
