import { Button, Dialog, RecordNumber, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { CreditPurchasesView } from '@/hooks/assistantCredits/useCreditPurchases';
import NameCell from '@/components/table/NameCell';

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
          <Button variant="outline" onClick={view.close}>{t('close')}</Button>
        </div>
      }
    >
      {purchase ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2"><NameCell name={purchase.ownerName} ownerId={purchase.ownerId} /><RecordNumber value={purchase.recordNumber} /></div>
          <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div><dt className="text-label text-muted-foreground">{t('amount')}</dt><dd className={cn('text-title tabular-nums', textTones.positive)}>{view.selectedAmount}</dd></div>
            <div><dt className="text-label text-muted-foreground">{t('provider')}</dt><dd className="text-body text-foreground">{view.labels.provider(purchase.provider)}</dd></div>
            <div><dt className="text-label text-muted-foreground">{t('phone')}</dt><dd className={cn('text-body tabular-nums', textTones.people)}>{purchase.phone}</dd></div>
            <div><dt className="text-label text-muted-foreground">{t('requestedOn')}</dt><dd className="text-body tabular-nums text-muted-foreground">{view.requestedAt}</dd></div>
            {purchase.paymentRef ? <div><dt className="text-label text-muted-foreground">{t('reference')}</dt><dd className="break-all text-body text-foreground">{purchase.paymentRef}</dd></div> : null}
            {view.decidedAt ? <div><dt className="text-label text-muted-foreground">{t('decidedOn')}</dt><dd className="text-body tabular-nums text-muted-foreground">{view.decidedAt}</dd></div> : null}
          </dl>
          {purchase.reason ? <div><p className="text-label text-muted-foreground">{t('reason')}</p><p className="text-body text-foreground">{view.labels.reason(purchase.reason)}</p></div> : null}
        </div>
      ) : null}
    </Dialog>
  );
}
