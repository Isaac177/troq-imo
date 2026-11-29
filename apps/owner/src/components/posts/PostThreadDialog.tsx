import { Send } from 'lucide-react';
import { Button, Dialog, Textarea } from '@mungini/ui-web';
import type { PostThreadsView } from '@/hooks/posts/usePostThreads';

type Props = { view: PostThreadsView };

export default function PostThreadDialog({ view }: Props) {
  const t = view.t;
  return (
    <Dialog
      open={view.opened !== null}
      onOpenChange={(open) => { if (!open) view.close(); }}
      title={view.opened?.buyerName ?? ''}
      footer={
        <div className="flex w-full items-end gap-2">
          <Textarea rows={2} value={view.draft} onChange={(event) => view.setDraft(event.target.value)} aria-label={t('reply')} placeholder={t('reply')} className="flex-1" maxLength={2000} />
          <Button variant="primary" size="icon" icon={<Send />} aria-label={t('send')} title={t('send')} loading={view.sending} disabled={!view.draft.trim()} onClick={() => void view.send()} />
        </div>
      }
    >
      <div className="flex max-h-[50vh] flex-col gap-2 overflow-y-auto">
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        {view.messagesLoading && view.messages.length === 0 ? <p className="text-label text-muted-foreground">{t('loading')}</p> : null}
        {view.messages.map((message) => (
          <div key={message.id} className={message.senderRole === 'BUYER' ? 'flex flex-col items-start' : 'flex flex-col items-end'}>
            <p className={message.senderRole === 'BUYER' ? 'max-w-[85%] rounded-lg bg-muted px-3 py-2 text-body text-foreground' : 'max-w-[85%] rounded-lg bg-primary px-3 py-2 text-body text-primary-foreground'}>{message.body}</p>
            <span className="text-label tabular-nums text-muted-foreground">{view.stamp(message.createdAt)}</span>
          </div>
        ))}
      </div>
    </Dialog>
  );
}
