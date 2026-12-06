import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { Button, Dialog, Select, Textarea } from '@mungini/ui-web';
import type { ReportQueueView } from '@/hooks/posts/useReportQueue';
import NameCell from '@/components/table/NameCell';

type Props = { view: ReportQueueView };

export default function ReportDialog({ view }: Props) {
  const t = view.labels.t;
  const report = view.selected;
  return (
    <Dialog
      open={report !== null}
      onOpenChange={(open) => { if (!open) view.close(); }}
      title={report ? view.labels.title({ titleEn: report.offerTitleEn, titleFr: report.offerTitleFr }) : ''}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={view.busy} onClick={view.close}>{t('close')}</Button>
          {view.canDecide ? <Button variant="primary" loading={view.busy} disabled={!view.outcome} onClick={() => void view.submit()}>{t('submitDecision')}</Button> : null}
        </div>
      }
    >
      {report ? (
        <div className="flex flex-col gap-3">
          {view.formError ? <p role="alert" className="text-label text-destructive">{view.formError}</p> : null}
          <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div><dt className="text-label text-muted-foreground">{t('owner')}</dt><dd className={cn(textTones.people, 'text-body text-foreground')}><NameCell name={report.ownerName} ownerId={report.ownerId} className="font-normal" /></dd></div>
            <div><dt className="text-label text-muted-foreground">{t('reporter')}</dt><dd className={cn(textTones.identity, 'text-body')}><NameCell name={report.reporterName} userId={report.reporterUserId} className="font-normal" /></dd></div>
            <div><dt className="text-label text-muted-foreground">{t('reportReason')}</dt><dd className={cn(textTones.identity, 'text-body')}>{view.labels.reportReason(report.reasonCode)}</dd></div>
            <div><dt className="text-label text-muted-foreground">{t('reportedAt')}</dt><dd className="text-body tabular-nums text-muted-foreground text-muted-foreground">{view.reportedAt}</dd></div>
          </dl>
          {report.note ? <div><p className="text-label text-muted-foreground">{t('note')}</p><p className="whitespace-pre-line text-body text-foreground">{report.note}</p></div> : null}
          {report.resolutionNote ? <div><p className="text-label text-muted-foreground">{t('resolutionNote')}</p><p className="whitespace-pre-line text-body text-foreground">{report.resolutionNote}</p></div> : null}
          {view.canDecide ? (
            <>
              <div className="flex flex-col gap-1 text-label text-muted-foreground">
                {t('reportDecision')}
                <Select options={view.outcomeOptions} value={view.outcome} onValueChange={view.setOutcome} placeholder={t('reportDecisionPlaceholder')} ariaLabel={t('reportDecision')} />
              </div>
              <label className="flex flex-col gap-1 text-label text-muted-foreground">
                {t('resolutionNote')}
                <Textarea rows={3} value={view.note} onChange={(event) => view.setNote(event.target.value)} aria-label={t('resolutionNote')} maxLength={1000} />
              </label>
            </>
          ) : null}
        </div>
      ) : null}
    </Dialog>
  );
}
