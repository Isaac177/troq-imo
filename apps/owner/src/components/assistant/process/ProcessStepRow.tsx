import { CircleAlert, Check } from 'lucide-react';
import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { AssistantProcessView } from '@/hooks/assistant/useAssistantProcess';

type Props = { step: AssistantProcessView['steps'][number]; index: number };

export default function ProcessStepRow({ step, index }: Props) {
  const { Icon } = step;
  return (
    <li className="flex animate-rise items-start gap-2.5 py-1" style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}>
      <span className={cn('mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md bg-muted [&_svg]:size-3.5', step.failed ? textTones.problem : textTones[step.tone])} aria-hidden="true">
        <Icon />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={cn('text-body', step.failed ? textTones.problem : 'text-foreground')}>{step.label}</span>
        {step.problem ? <span className={cn('text-label', textTones.problem)}>{step.problem}</span> : null}
      </span>
      {step.failed ? <CircleAlert className={cn('mt-0.5 size-4 shrink-0', textTones.problem)} aria-hidden="true" /> : <Check className={cn('mt-0.5 size-4 shrink-0', textTones.positive)} aria-hidden="true" />}
    </li>
  );
}
