import { AmountInput, Button, Dialog, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { PackManagerView } from '@/hooks/assistantPricing/usePackManager';

type Props = { view: PackManagerView };

export default function PackDialog({ view }: Props) {
  const t = view.t;
  return (
    <Dialog
      open={view.dialogOpen}
      onOpenChange={view.setDialogOpen}
      title={t(view.editing ? 'editPack' : 'addPack')}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={view.busy} onClick={() => view.setDialogOpen(false)}>{t('cancel')}</Button>
          <Button variant="primary" loading={view.busy} disabled={!view.canSubmit} onClick={() => void view.submit()}>{t('save')}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-2">
        {view.formError ? <p role="alert" className={cn('text-label', textTones.problem)}>{view.formError}</p> : null}
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          <label htmlFor="pack-credits">{t('packCredits')}</label>
          <AmountInput id="pack-credits" value={view.creditsText} onValueChange={view.setCreditsText} unit={t('packLabel')} ariaLabel={t('packCredits')} placeholder="0" />
        </div>
      </div>
    </Dialog>
  );
}
