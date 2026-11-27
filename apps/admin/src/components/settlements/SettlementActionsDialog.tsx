import { Button, Dialog, Input, Select } from '@mungini/ui-web';
import type { SettlementActions } from '@/hooks/settlements/useSettlementActions';

export default function SettlementActionsDialog({ actions }: { actions: SettlementActions }) {
  return (
    <Dialog
      open={actions.open}
      onOpenChange={actions.onOpenChange}
      title={actions.labels.title}
      description={actions.labels.description}
      size="sm"
      footer={
        <>
          <Button variant="outline" disabled={actions.busy} onClick={actions.close}>{actions.labels.cancel}</Button>
          <Button variant={actions.destructive ? 'destructive' : 'primary'} loading={actions.busy} disabled={!actions.canSubmit} onClick={() => void actions.submit()}>
            {actions.labels.confirm}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        {actions.error ? <p role="alert" className="text-label text-destructive">{actions.error}</p> : null}
        {actions.action === 'pay' ? (
          <>
            {actions.payout ? (
              <div className="flex flex-col gap-0.5 text-body">
                <p>
                  {actions.labels.payoutTo} <span className="font-medium">{actions.payout.accountName}</span>
                </p>
                <p className="tabular-nums text-muted-foreground">{actions.payout.maskedNumber}</p>
                <p className="text-label text-muted-foreground">{actions.payout.methodLabel}</p>
              </div>
            ) : (
              <p className="text-label text-tone-attention">{actions.labels.payoutMissing}</p>
            )}
            <label className="flex flex-col gap-1 text-label text-muted-foreground">
              {actions.labels.paymentRef}
              <Input value={actions.paymentRef} maxLength={120} onChange={(event) => actions.setPaymentRef(event.target.value)} aria-label={actions.labels.paymentRef} />
              <span className="text-micro">{actions.labels.paymentRefHint}</span>
            </label>
          </>
        ) : null}
        {actions.action === 'fail' ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {actions.labels.reason}
            <Select options={actions.reasonOptions} value={actions.reasonCode} onValueChange={actions.setReasonCode} ariaLabel={actions.labels.reason} />
          </label>
        ) : null}
      </div>
    </Dialog>
  );
}
