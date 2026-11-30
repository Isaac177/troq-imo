import { ArrowUp, Sparkles, X } from 'lucide-react';
import { Button, Select, Switch, Textarea, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import ComposerAttach from '@/components/assistant/composer/ComposerAttach';
import ComposerBatch from '@/components/assistant/composer/ComposerBatch';
import ComposerDictation from '@/components/assistant/composer/ComposerDictation';
import ComposerFiles from '@/components/assistant/composer/ComposerFiles';
import CreditRing from '@/components/assistant/composer/CreditRing';
import type { AssistantComposerView } from '@/hooks/assistant/useAssistantComposer';
import type { AssistantUsageView } from '@/hooks/assistant/useAssistantUsage';

type Props = { view: AssistantComposerView; hero?: boolean; question?: string; usage?: AssistantUsageView };

export default function AssistantComposer({ view, hero = false, question, usage }: Props) {
  const t = view.labels.translate;
  return (
    <div className="flex flex-col gap-2">
      {question ? (
        <p className={cn('animate-rise rounded-lg bg-muted px-3 py-2 text-label', textTones.attention)}><span className="font-medium">{t('awaitingAnswer')}:</span> {question}</p>
      ) : null}
      {!view.configured ? <p role="status" className="text-label text-muted-foreground">{t('notConfigured')}</p> : null}
      {view.error ? <p role="alert" className={cn('text-label', textTones.problem)}>{view.error}</p> : null}
      {view.notice ? <p role="status" className={cn('text-label', textTones.positive)}>{view.notice}</p> : null}
      <div className={cn('flex flex-col gap-2 rounded-2xl bg-card p-2.5 shadow-lg transition-shadow duration-300 ease-in-out focus-within:shadow-xl', hero && 'justify-between')}>
        {view.hasContext ? (
          <div className="flex items-center justify-between gap-2 rounded-lg bg-muted px-2.5 py-1">
            <p className={cn('flex items-center gap-1.5 text-label', textTones.identity)}><Sparkles className="size-3.5" aria-hidden="true" />{view.contextLabel}</p>
            <Button variant="ghostDanger" size="icon" className="size-6" icon={<X />} aria-label={t('clearContext')} title={t('clearContext')} onClick={view.clearContext} />
          </div>
        ) : null}
        <ComposerFiles view={view} />
        <div className="relative">
          {view.request === '' ? (
            <span key={view.placeholderKey} aria-hidden="true" className="pointer-events-none absolute inset-x-1 top-2 animate-rise truncate text-body text-muted-foreground">{view.placeholder}</span>
          ) : null}
          <Textarea
            rows={hero ? 3 : 1}
            value={view.request}
            onChange={(event) => view.setRequest(event.target.value)}
            onKeyDown={view.onKeyDown}
            aria-label={t('composerLabel')}
            className="min-h-[40px] max-h-[200px] resize-none border-0 bg-transparent px-1 shadow-none [field-sizing:content] focus-visible:ring-0"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            <ComposerAttach view={view} />
            <ComposerBatch view={view} />
            {view.owners.length > 1 ? (
              <div className="w-[150px]"><Select options={view.ownerOptions} value={view.ownerId} onValueChange={view.setOwnerId} ariaLabel={t('owner')} /></div>
            ) : null}
            {!view.answering ? (
              <>
                <div className="hidden sm:block"><Switch checked={view.allowSubmit} onCheckedChange={view.setAllowSubmit} label={t('allowSubmit')} /></div>
                <div className="sm:hidden"><Switch checked={view.allowSubmit} onCheckedChange={view.setAllowSubmit} ariaLabel={t('allowSubmit')} /></div>
              </>
            ) : null}
          </div>
          <div className="ml-auto flex items-center gap-1">
            {usage ? <CreditRing view={usage} /> : null}
            <ComposerDictation view={view} />
            <Button variant="primary" size="icon" icon={<ArrowUp />} loading={view.busy} disabled={!view.canSend} aria-label={t('send')} title={t('send')} onClick={() => void view.submit()} />
          </div>
        </div>
      </div>
    </div>
  );
}
