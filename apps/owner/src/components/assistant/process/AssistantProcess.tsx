import { ChevronDown } from 'lucide-react';
import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import ProcessLive from '@/components/assistant/process/ProcessLive';
import ProcessStepRow from '@/components/assistant/process/ProcessStepRow';
import type { AssistantProcessView } from '@/hooks/assistant/useAssistantProcess';

type Props = { view: AssistantProcessView };

export default function AssistantProcess({ view }: Props) {
  if (!view.visible) return null;
  return (
    <div className="flex flex-col gap-1">
      <button type="button" aria-expanded={view.expanded} onClick={view.toggle} className="flex w-fit items-center gap-2 rounded-md py-1 text-left transition-colors duration-200 ease-in-out hover:text-foreground">
        <span className={cn('text-body font-medium', view.running ? textTones.attention : textTones.identity)}>{view.title}</span>
        <span className="text-label tabular-nums text-muted-foreground">{view.summary}</span>
        <ChevronDown className={cn('size-4 text-muted-foreground transition-transform duration-200 ease-in-out', view.expanded ? 'rotate-0' : '-rotate-90')} aria-hidden="true" />
      </button>
      <div className={cn('grid transition-[grid-template-rows,opacity] duration-300 ease-in-out', view.expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}>
        <div className="min-h-0 overflow-hidden">
          <ol className="flex flex-col rounded-lg bg-muted/50 px-3 py-2">
            {view.steps.map((step, index) => <ProcessStepRow key={step.position} step={step} index={index} />)}
            {view.running ? <ProcessLive label={view.liveLabel} /> : null}
          </ol>
        </div>
      </div>
    </div>
  );
}
