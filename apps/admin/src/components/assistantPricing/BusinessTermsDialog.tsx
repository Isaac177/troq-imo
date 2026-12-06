import { AmountInput, Button, Dialog, Input, Switch, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { BusinessTermsView } from '@/hooks/assistantPricing/useBusinessTerms';
import NameCell from '@/components/table/NameCell';

type Props = { view: BusinessTermsView };

export default function BusinessTermsDialog({ view }: Props) {
  const t = view.t;
  return (
    <Dialog
      open={view.selected !== null}
      onOpenChange={(open) => { if (!open) view.close(); }}
      title={view.selected ? `${t('editTerms')} - ${view.selected.ownerName}` : ''}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={view.busy} onClick={view.close}>{t('cancel')}</Button>
          <Button variant="primary" loading={view.busy} onClick={() => void view.submit()}>{t('save')}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        {view.selected ? <NameCell name={view.selected.ownerName} ownerId={view.selected.ownerId} /> : null}
        {view.formError ? <p role="alert" className={cn('text-label', textTones.problem)}>{view.formError}</p> : null}
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          <label htmlFor="terms-price">{t('ownPrice')}</label>
          <AmountInput id="terms-price" value={view.priceText} onValueChange={view.setPriceText} ariaLabel={t('ownPrice')} placeholder="0" />
          <span>{t('ownPriceHint')} {view.platformHint}</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-body text-foreground">{t('assistant')}: <span className={view.enabled ? textTones.positive : textTones.problem}>{t(view.enabled ? 'assistantOn' : 'assistantOff')}</span></span>
          <Switch checked={view.enabled} onCheckedChange={view.setEnabled} ariaLabel={t('assistant')} />
        </div>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {t('reason')}
          <Input value={view.reason} onChange={(event) => view.setReason(event.target.value)} placeholder={t('reasonPlaceholder')} aria-label={t('reason')} />
        </label>
      </div>
    </Dialog>
  );
}
