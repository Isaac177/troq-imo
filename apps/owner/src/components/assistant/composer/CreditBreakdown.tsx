import { cn } from '@mungini/ui-web';
import { statusTextTones } from '@mungini/theme/tones';
import BuyCreditsLink from '@/components/assistant/home/BuyCreditsLink';
import type { AssistantUsageView } from '@/hooks/assistant/useAssistantUsage';

type Row = { key: string; label: string; value: string };

type Props = { view: AssistantUsageView; rows: Row[] };

export default function CreditBreakdown({ view, rows }: Props) {
  return (
    <div role="dialog" aria-label={view.cardLabels.title} className="absolute bottom-full right-0 z-20 mb-2 flex w-64 max-w-[calc(100vw-2rem)] animate-rise flex-col gap-2.5 rounded-xl bg-popover p-3 shadow-lg">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-body font-semibold text-foreground">{view.cardLabels.title}</p>
        <p className={cn('text-label', statusTextTones[view.tone])}>{view.state}</p>
      </div>
      <dl className="flex flex-col gap-1.5">
        {rows.map((row) => (
          <div key={row.key} className="flex items-center justify-between gap-3 text-body">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="font-medium tabular-nums text-foreground">{row.value}</dd>
          </div>
        ))}
      </dl>
      {view.nearLimit ? <BuyCreditsLink label={view.labels.buy} /> : null}
    </div>
  );
}
