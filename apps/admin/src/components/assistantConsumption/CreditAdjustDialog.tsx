import { ArrowLeftRight } from 'lucide-react';
import { AmountInput, Button, Dialog, Input, SearchableSelect, SegmentedControl, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { CreditAdjustView } from '@/hooks/assistantConsumption/useCreditAdjust';

type Props = { view: CreditAdjustView };

export default function CreditAdjustDialog({ view }: Props) {
  const t = view.t;
  return (
    <Dialog
      open={view.open}
      onOpenChange={view.setOpen}
      title={t('adjustTitle')}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={view.busy} onClick={() => view.setOpen(false)}>{t('cancel')}</Button>
          <Button variant={view.direction === 'REMOVE' ? 'outlineDanger' : 'primary'} loading={view.busy} disabled={!view.ready} onClick={() => void view.submit()}>{t('confirm')}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        {view.formError ? <p role="alert" className={cn('text-label', textTones.problem)}>{view.formError}</p> : null}
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          {t('business')}
          <SearchableSelect
            options={view.ownerOptions}
            value={view.owner?.ownerId ?? ''}
            selectedLabel={view.owner?.ownerName}
            onValueChange={view.chooseOwner}
            placeholder={t('chooseBusiness')}
            searchPlaceholder={t('searchBusiness')}
            search={view.search}
            onSearchChange={view.setSearch}
            loading={view.searching}
            ariaLabel={t('business')}
          />
          {view.owner ? <span className="tabular-nums">{view.balanceNowText} - {view.priceText}</span> : null}
          {view.assistantOff ? <span className={textTones.attention}>{t('assistantOff')}</span> : null}
        </div>
        <SegmentedControl size="sm" ariaLabel={t('direction')} items={view.directionItems} value={view.direction} onChange={view.setDirection} />
        <div className="grid grid-cols-1 items-end gap-2 sm:grid-cols-[1fr_auto_1fr]">
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {t('amountCdf')}
            <AmountInput value={view.amountText} onValueChange={view.changeAmount} disabled={!view.owner} ariaLabel={t('amountCdf')} placeholder="0" />
          </label>
          <ArrowLeftRight className="mb-2.5 hidden size-4 text-muted-foreground sm:block" aria-hidden="true" />
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {t('creditsField')}
            <AmountInput value={view.creditsText} onValueChange={view.changeCredits} disabled={!view.owner} unit={t('creditsUnit')} ariaLabel={t('creditsField')} invalid={view.exceeds} placeholder="0" />
          </label>
        </div>
        {view.roundedDown ? <p className={cn('text-label tabular-nums', textTones.attention)}>{t('rounded')} {view.appliedText}</p> : null}
        {view.balanceAfterText ? <p className={cn('text-label tabular-nums', view.exceeds ? textTones.problem : textTones.count)}>{view.balanceAfterText}</p> : null}
        {view.exceeds ? <p role="alert" className={cn('text-label', textTones.problem)}>{view.labels.error('AGENT_ADJUST_EXCEEDS_BALANCE')}</p> : null}
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {t('reason')}
          <Input value={view.reason} onChange={(event) => view.setReason(event.target.value)} placeholder={t('reasonPlaceholder')} aria-label={t('reason')} />
        </label>
      </div>
    </Dialog>
  );
}
