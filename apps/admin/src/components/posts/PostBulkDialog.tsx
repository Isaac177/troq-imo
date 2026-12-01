import { Button, Dialog, Select, Textarea } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { usePostBulk } from '@/hooks/posts/usePostBulk';

type Props = { view: ReturnType<typeof usePostBulk> };

export default function PostBulkDialog({ view }: Props) {
  const t = view.labels.t;
  const action = view.action;
  const finished = view.outcome !== null;

  return (
    <Dialog
      open={action !== null}
      onOpenChange={(next) => (next ? undefined : view.close())}
      title={view.text.title}
      description={action === 'APPROVED' ? t('bulkApproveHint') : view.needsReason ? t('bulkReasonHint') : undefined}
      footer={
        finished ? (
          <Button variant="primary" onClick={view.close}>
            {t('bulkDone')}
          </Button>
        ) : (
          <>
            <Button variant="outline" disabled={view.busy} onClick={view.close}>
              {t('close')}
            </Button>
            <Button variant="primary" loading={view.busy} disabled={!view.ready || view.total === 0} onClick={() => void view.submit()}>
              {view.text.run}
            </Button>
          </>
        )
      }
    >
      <div className="flex flex-col gap-3">
        {view.needsReason && !finished ? (
          <>
            <Select options={view.reasonOptions} value={view.reason} onValueChange={view.setReason} placeholder={t('reasonPlaceholder')} ariaLabel={t('reason')} />
            <Textarea rows={3} value={view.guidance} onChange={(event) => view.setGuidance(event.target.value)} placeholder={t('guidance')} aria-label={t('guidance')} maxLength={1000} />
          </>
        ) : null}
        {view.busy || finished ? (
          <div className="flex flex-col gap-1.5">
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-all duration-300 ease-in-out" style={{ width: `${view.progress}%` }} />
            </div>
            <p className="text-label tabular-nums text-muted-foreground">
              {view.text.progress}
            </p>
          </div>
        ) : null}
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        {view.outcome ? (
          <div className="flex flex-col gap-1 text-body">
            <p className={textTones.positive}>{view.text.succeeded}</p>
            {view.outcome.failures.length > 0 ? (
              <>
                <p className={textTones.problem}>{view.text.failed}</p>
                <p className="text-label text-muted-foreground">{t('bulkPartial')}</p>
                <ul className="max-h-40 overflow-y-auto text-label text-muted-foreground">
                  {view.outcome.failures.slice(0, 50).map((failure) => (
                    <li key={failure.id} className="truncate">{failure.message}</li>
                  ))}
                </ul>
              </>
            ) : null}
          </div>
        ) : null}
      </div>
    </Dialog>
  );
}
