import { Button, Dialog, Select, Textarea } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { BulkDialogView } from '@/types/bulk/bulk';

type Props = { view: BulkDialogView };

export default function BulkDialog({ view }: Props) {
  const { fields, labels } = view;
  const hasFields = Boolean(fields.reason || fields.note);

  return (
    <Dialog
      open={view.open}
      onOpenChange={(next) => (next ? undefined : view.close())}
      title={view.title}
      description={hasFields ? labels.sameForAll : undefined}
      footer={
        view.finished ? (
          <Button variant="primary" onClick={view.close}>
            {labels.done}
          </Button>
        ) : (
          <>
            <Button variant="outline" disabled={view.busy} onClick={view.close}>
              {labels.close}
            </Button>
            <Button variant="primary" loading={view.busy} disabled={!view.ready} onClick={view.submit}>
              {view.run}
            </Button>
          </>
        )
      }
    >
      <div className="flex flex-col gap-3">
        {!view.finished && fields.reason ? <Select options={fields.reason.options} value={view.reason} onValueChange={view.setReason} placeholder={labels.reasonPlaceholder} ariaLabel={labels.reason} /> : null}
        {!view.finished && fields.note ? (
          <Textarea rows={3} value={view.note} onChange={(event) => view.setNote(event.target.value)} placeholder={fields.note.required ? labels.noteRequiredPlaceholder : labels.notePlaceholder} aria-label={labels.notePlaceholder} maxLength={1000} />
        ) : null}
        {view.busy || view.finished ? (
          <div className="flex flex-col gap-1.5">
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-all duration-300 ease-in-out" style={{ width: `${view.progress}%` }} />
            </div>
            <p className="text-label tabular-nums text-muted-foreground">{view.text.progress}</p>
          </div>
        ) : null}
        {view.finished ? (
          <div className="flex flex-col gap-1 text-body">
            <p className={textTones.positive}>{view.text.succeeded}</p>
            {view.failures.length > 0 ? (
              <>
                <p className={textTones.problem}>{view.text.failed}</p>
                <p className="text-label text-muted-foreground">{labels.partial}</p>
                <ul className="max-h-40 overflow-y-auto text-label text-muted-foreground">
                  {view.failures.slice(0, 20).map((message) => (
                    <li key={message} className="truncate">{message}</li>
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
