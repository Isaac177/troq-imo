import { Button, Dialog, Input } from '@mungini/ui-web';
import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { PurgeFlow } from '@/hooks/trash/usePurgeFlow';
import PurgeReportList from './PurgeReportList';

type Props = { flow: PurgeFlow; t: (key: string, options?: Record<string, unknown>) => string };

export default function PurgeDialog({ flow, t }: Props) {
  return (
    <Dialog
      open={flow.target !== null}
      onOpenChange={(open) => (open ? undefined : flow.close())}
      title={t('purgeTitle')}
      description={flow.target ? t('purgeBody', { name: flow.target.title }) : undefined}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={flow.busy} onClick={flow.close}>{t('cancel')}</Button>
          <Button variant="outlineDanger" loading={flow.busy} disabled={!flow.ready} onClick={() => void flow.confirm()}>{t('actions.purge')}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        {flow.error ? <p role="alert" className={cn('text-label', textTones.problem)}>{flow.error}</p> : null}
        {flow.previewing ? <p className="text-label text-muted-foreground">{t('previewing')}</p> : null}
        {flow.report ? <PurgeReportList report={flow.report} rowsLabel={t('rows')} filesLabel={t('files')} totalLabel={t('willDelete')} /> : null}
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {t('reasonOptional')}
          <Input value={flow.reason} onChange={(event) => flow.setReason(event.target.value)} aria-label={t('reasonOptional')} />
        </label>
      </div>
    </Dialog>
  );
}
