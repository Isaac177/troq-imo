import { ArrowLeft, RotateCcw, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, ConfirmDialog, StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import type { useAssistantTask } from '@/hooks/assistant/useAssistantTask';

type Props = { view: ReturnType<typeof useAssistantTask> };

export default function ChatHeader({ view }: Props) {
  const t = view.labels.translate;
  return (
    <header className="flex items-center gap-2">
      <Button asChild variant="ghost" size="icon"><Link to="/assistant" aria-label={t('back')} title={t('back')}><ArrowLeft aria-hidden="true" /></Link></Button>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="truncate text-title font-semibold text-foreground">{view.title || t('title')}</p>
        <StatusDot tone={view.running ? 'warning' : statusToneFor(view.status)} label={view.statusLabel} className="text-label" />
      </div>
      {view.canCancel ? <Button variant="ghostDanger" size="icon" icon={<X />} loading={view.busy} aria-label={t('cancel')} title={t('cancel')} onClick={() => void view.cancel()} /> : null}
      {view.canRetry ? <Button variant="ghost" size="icon" icon={<RotateCcw />} loading={view.busy} aria-label={t('retry')} title={t('retry')} onClick={() => void view.retry()} /> : null}
      {!view.running && view.status !== 'NEEDS_INFORMATION' ? <Button variant="ghostDanger" size="icon" icon={<Trash2 />} aria-label={view.forgetLabels.action} title={view.forgetLabels.action} onClick={view.askForget} /> : null}
      <ConfirmDialog open={view.forgetOpen} onOpenChange={(open) => (open ? undefined : view.cancelForget())} title={view.forgetLabels.title} description={view.forgetLabels.body} confirmLabel={view.forgetLabels.confirm} destructive loading={view.busy} onConfirm={() => void view.forget()} />
    </header>
  );
}
