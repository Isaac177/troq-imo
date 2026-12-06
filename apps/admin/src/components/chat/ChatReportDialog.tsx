import { Button, Dialog } from '@mungini/ui-web';
import type { ChatReportsView } from '@/hooks/chat/useChatReports';
import NameCell from '@/components/table/NameCell';

type Props = { view: ChatReportsView };

export default function ChatReportDialog({ view }: Props) {
  const report = view.detail?.report;
  const labels = view.labels;
  return (
    <Dialog
      open={Boolean(report)}
      onOpenChange={(open) => { if (!open) view.close(); }}
      title={labels.title}
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" disabled={view.busy} onClick={view.close}>{labels.close}</Button>
          <Button variant="outline" disabled={view.busy} onClick={view.openConversation}>{labels.openConversation}</Button>
          {view.canResolve ? (
            <>
              <Button variant="outline" disabled={view.busy} onClick={() => void view.resolve('DISMISSED')}>{labels.dismiss}</Button>
              <Button variant="primary" loading={view.busy} onClick={() => void view.resolve('ACTIONED')}>{labels.actioned}</Button>
            </>
          ) : null}
        </div>
      }
    >
      {report ? (
        <div className="flex flex-col gap-3">
          {view.formError ? <p role="alert" className="text-label text-destructive">{labels.failed}</p> : null}
          <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div><dt className="text-label text-muted-foreground">{labels.reporter}</dt><dd className="text-body text-foreground"><NameCell name={report.reporterName ?? labels.unknown} userId={report.reporterUserId} className="font-normal" /></dd></div>
            <div><dt className="text-label text-muted-foreground">{labels.reported}</dt><dd className="text-body text-foreground">{report.reportedName ?? labels.unknown}</dd></div>
            <div><dt className="text-label text-muted-foreground">{labels.reason}</dt><dd className="text-body text-foreground">{view.reportedReason}</dd></div>
            <div><dt className="text-label text-muted-foreground">{labels.date}</dt><dd className="text-body tabular-nums text-muted-foreground">{view.reportedAt}</dd></div>
          </dl>
          {report.note ? <div><p className="text-label text-muted-foreground">{labels.note}</p><p className="whitespace-pre-line text-body text-foreground">{report.note}</p></div> : null}
          <div className="flex flex-col gap-1">
            <p className="text-label text-muted-foreground">{labels.messages}</p>
            {view.messages.length === 0 ? <p className="text-body text-muted-foreground">{labels.noMessages}</p> : null}
            <ul className="flex max-h-64 flex-col gap-1 overflow-y-auto">
              {view.messages.map((message) => (
                <li key={message.id} className={message.flagged ? 'rounded-card bg-destructive/10 px-2 py-1' : 'px-2 py-1'}>
                  <p className="text-micro text-muted-foreground"><span>{message.name}</span> <span className="tabular-nums">{message.time}</span></p>
                  <p className="whitespace-pre-wrap break-words text-body text-foreground">{message.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}
