import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@mungini/ui-web';
import { statusDotTones, statusTextTones } from '@mungini/theme/tones';
import type { AssistantUsageView } from '@/hooks/assistant/useAssistantUsage';
import { usageBadgeFills, usageGradients } from '@/utils/layout/usageStyles';

type Props = { view: AssistantUsageView; onNavigate: () => void };

export default function UsageCard({ view, onNavigate }: Props) {
  if (!view.ready) return null;
  return (
    <Link to="/buy-credits" onClick={onNavigate} aria-label={view.cardLabels.title} className={cn('flex flex-col gap-3 rounded-2xl p-3.5 shadow-sm ring-1 ring-inset ring-foreground/5 transition-shadow duration-300 ease-in-out hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', usageGradients[view.tone])}>
      <span className="flex items-center gap-2">
        <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-lg shadow-sm transition-colors duration-300 ease-in-out', usageBadgeFills[view.tone])} aria-hidden="true"><Sparkles className="size-4" /></span>
        <span className="min-w-0 flex-1 truncate text-label font-medium text-muted-foreground">{view.cardLabels.title}</span>
      </span>
      <span className="flex items-end justify-between gap-2">
        <span className="flex flex-col gap-1">
          <span className="text-[26px] font-semibold leading-none tabular-nums text-foreground">{view.remaining}</span>
          <span className="text-label text-muted-foreground">{view.cardLabels.unit} {view.cardLabels.remaining}</span>
        </span>
        <span className={cn('rounded-full bg-background/80 px-2 py-0.5 text-micro font-semibold', statusTextTones[view.tone])}>{view.state}</span>
      </span>
      <span className="h-2 overflow-hidden rounded-full bg-foreground/10" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={view.remainingPercent} aria-label={view.cardLabels.title}>
        <span className={cn('block h-full rounded-full transition-[width,background-color] duration-500 ease-in-out', statusDotTones[view.tone])} style={{ width: `${view.remainingPercent}%` }} />
      </span>
      <span className="flex flex-col gap-0.5 text-micro tabular-nums text-muted-foreground">
        <span className="flex justify-between gap-2"><span>{view.cardLabels.bought}</span><span className="text-foreground">{view.bought}</span></span>
        <span className="flex justify-between gap-2"><span>{view.cardLabels.price}</span><span className="text-foreground">{view.price}</span></span>
        <span className="flex justify-between gap-2"><span>{view.cardLabels.tokens}</span><span className="text-foreground">{view.tokensPerCredit}</span></span>
      </span>
    </Link>
  );
}
