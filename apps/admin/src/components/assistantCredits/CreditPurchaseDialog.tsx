import { Button, Dialog, Input, RecordNumber, Select, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { CreditPurchasesView } from '@/hooks/assistantCredits/useCreditPurchases';

type Props = { view: CreditPurchasesView };

export default function CreditPurchaseDialog({ view }: Props) {
  const t = view.t;
  const purchase = view.selected;
  return (
    <Dialog
      open={purchase !== null}
      onOpenChange={(open) => { if (!open) view.close(); }}
      title={purchase ? `${purchase.ownerName} - ${view.selectedCredits} ${t('credits')}` : ''}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={view.busy} onClick={view.close}>{t('close')}</Button>
          {view.canDecide ? <Button variant="primary" loading={view.busy} disabled={!view.ready} onClick={() => void view.submit()}>{t('submitDecision')}</Button> : null}
        </div>
      }
    >
      {purchase ? (
        <div className="flex flex-col gap-3">
          {view.formError ? <p role="alert" className={cn('text-label', textTones.problem)}>{view.formError}</p> : null}
          <RecordNumber value={purchase.recordNumber} />
          <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div><dt className="text-label text-muted-foreground">{t('amount')}</dt><dd className={cn('text-title tabular-nums', textTones.positive)}>{view.selectedAmount}</dd></div>
            <div><dt className="text-label text-muted-foreground">{t('provider')}</dt><dd className="text-body text-foreground">{view.labels.provider(purchase.provider)}</dd></div>
            <div><dt className="text-label text-muted-foreground">{t('phone')}</dt><dd className={cn('text-body tabular-nums', textTones.people)}>{purchase.phone}</dd></div>
            <div><dt className="text-label text-muted-foreground">{t('requestedOn')}</dt><dd className="text-body tabular-nums text-muted-foreground">{view.requestedAt}</dd></div>
            {purchase.paymentRef ? <div><dt className="text-label text-muted-foreground">{t('reference')}</dt><dd className="break-all text-body text-foreground">{purchase.paymentRef}</dd></div> : null}
            {view.decidedAt ? <div><dt className="text-label text-muted-foreground">{t('decidedOn')}</dt><dd className="text-body tabular-nums text-muted-foreground">{view.decidedAt}</dd></div> : null}
          </dl>
          {purchase.reason ? <div><p className="text-label text-muted-foreground">{t('reason')}</p><p className="text-body text-foreground">{purchase.reason}</p></div> : null}
          {view.canDecide ? (
            <>
              <div className="flex flex-col gap-1 text-label text-muted-foreground">
                {t('decision')}
                <Select options={view.decisionOptions} value={view.decision} onValueChange={view.setDecision} placeholder={t('decisionPlaceholder')} ariaLabel={t('decision')} />
              </div>
              <label className="flex flex-col gap-1 text-label text-muted-foreground">
                {t('reference')}
                <Input value={view.reference} onChange={(event) => view.setReference(event.target.value)} placeholder={t('referencePlaceholder')} aria-label={t('reference')} />
              </label>
              {view.needsReason ? (
                <label className="flex flex-col gap-1 text-label text-muted-foreground">
                  {t('reason')}
                  <Input value={view.reason} onChange={(event) => view.setReason(event.target.value)} placeholder={t('reasonPlaceholder')} aria-label={t('reason')} />
                </label>
              ) : null}
            </>
          ) : null}
        </div>
      ) : null}
    </Dialog>
  );
}
