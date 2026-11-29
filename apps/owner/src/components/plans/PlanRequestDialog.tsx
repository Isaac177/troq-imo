import { Button, Dialog, Input, Textarea } from '@mungini/ui-web';
import type { OwnerPlanView } from '@/hooks/plans/useOwnerPlan';

type Props = { view: OwnerPlanView };

export default function PlanRequestDialog({ view }: Props) {
  return (
    <Dialog
      open={Boolean(view.target)}
      onOpenChange={(open) => { if (!open) view.closeRequest(); }}
      title={`${view.labels.requestTitle}: ${view.targetName}`}
      description={view.labels.requestHelp}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={view.busy} onClick={view.closeRequest}>{view.labels.close}</Button>
          <Button variant="primary" loading={view.busy} disabled={!view.requestReady} onClick={() => void view.submitRequest()}>{view.labels.submit}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        {view.formError ? <p role="alert" className="text-label text-destructive">{view.formError}</p> : null}
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          <span>{view.labels.requestAmount}</span>
          <p className="text-title tabular-nums text-foreground">{view.targetAmount}</p>
        </div>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {view.labels.paymentRef}
          <Input value={view.paymentRef} onChange={(event) => view.setPaymentRef(event.target.value)} aria-label={view.labels.paymentRef} maxLength={80} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {view.labels.note}
          <Textarea rows={3} value={view.note} onChange={(event) => view.setNote(event.target.value)} aria-label={view.labels.note} maxLength={500} />
        </label>
      </div>
    </Dialog>
  );
}
