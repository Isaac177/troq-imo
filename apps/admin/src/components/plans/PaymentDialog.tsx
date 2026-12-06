import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { Button, Dialog, RecordNumber, Select } from '@mungini/ui-web';
import type { PaymentsView } from '@/hooks/plans/usePayments';
import NameCell from '@/components/table/NameCell';

type Props = { view: PaymentsView };

export default function PaymentDialog({ view }: Props) {
  const t = view.labels.t;
  const payment = view.selected;
  return (
    <Dialog
      open={payment !== null}
      onOpenChange={(open) => { if (!open) view.close(); }}
      title={payment ? `${payment.ownerName} - ${view.selectedPlan}` : ''}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={view.busy} onClick={view.close}>{t('close')}</Button>
          {view.canDecide ? <Button variant="primary" loading={view.busy} disabled={!view.ready} onClick={() => void view.submit()}>{t('submitDecision')}</Button> : null}
        </div>
      }
    >
      {payment ? (
        <div className="flex flex-col gap-3">
          {view.formError ? <p role="alert" className="text-label text-destructive">{view.formError}</p> : null}
          <div className="flex flex-wrap items-center justify-between gap-2"><NameCell name={payment.ownerName} ownerId={payment.ownerId} /><RecordNumber value={payment.recordNumber} /></div>
          <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div><dt className="text-label text-muted-foreground">{t('amount')}</dt><dd className={cn(textTones.count, 'text-title tabular-nums text-foreground')}>{view.selectedAmount}</dd></div>
            <div><dt className="text-label text-muted-foreground">{t('reference')}</dt><dd className={cn(textTones.identity, 'break-all text-body text-foreground')}>{payment.paymentRef}</dd></div>
            <div><dt className="text-label text-muted-foreground">{t('requestedOn')}</dt><dd className="text-body tabular-nums text-muted-foreground">{view.requestedAt}</dd></div>
            {view.decidedAt ? <div><dt className="text-label text-muted-foreground">{t('decidedOn')}</dt><dd className="text-body tabular-nums text-muted-foreground">{view.decidedAt}</dd></div> : null}
          </dl>
          {payment.note ? <div><p className="text-label text-muted-foreground">{t('note')}</p><p className="whitespace-pre-line text-body text-foreground">{payment.note}</p></div> : null}
          {payment.reasonCode ? <div><p className="text-label text-muted-foreground">{t('reason')}</p><p className={cn(textTones.identity, 'text-body')}>{view.labels.reason(payment.reasonCode)}</p></div> : null}
          {view.canDecide ? (
            <>
              <div className="flex flex-col gap-1 text-label text-muted-foreground">
                {t('decision')}
                <Select options={view.decisionOptions} value={view.decision} onValueChange={view.setDecision} placeholder={t('decisionPlaceholder')} ariaLabel={t('decision')} />
              </div>
              {view.needsReason ? (
                <div className="flex flex-col gap-1 text-label text-muted-foreground">
                  {t('reason')}
                  <Select options={view.reasonOptions} value={view.reason} onValueChange={view.setReason} placeholder={t('reasonPlaceholder')} ariaLabel={t('reason')} />
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      ) : null}
    </Dialog>
  );
}
