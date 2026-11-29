import { cn } from '@mungini/ui-web';
import { statusDotTones, statusTextTones, textTones } from '@mungini/theme/tones';
import BuyCreditsLink from '@/components/assistant/home/BuyCreditsLink';
import type { AssistantUsageView } from '@/hooks/assistant/useAssistantUsage';

type Props = { view: AssistantUsageView };

export default function UsageMeter({ view }: Props) {
  if (!view.ready) return null;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-label text-muted-foreground">{view.labels.title}</p>
        <p className={cn('text-label tabular-nums', statusTextTones[view.tone])}>{view.remaining} / {view.bought} {view.labels.unit}</p>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={view.remainingPercent}>
        <div className={cn('h-full rounded-full transition-[width] duration-300 ease-in-out', statusDotTones[view.tone])} style={{ width: `${view.remainingPercent}%` }} />
      </div>
      {view.nearLimit ? <BuyCreditsLink label={view.labels.buy} /> : null}
      {view.reached ? <p role="alert" className={cn('text-label', textTones.problem)}>{view.labels.reached}</p> : null}
    </div>
  );
}
