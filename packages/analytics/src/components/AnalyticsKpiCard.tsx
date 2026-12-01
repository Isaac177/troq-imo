import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { KpiItem } from '../types/analytics';

const icons = { up: TrendingUp, down: TrendingDown, flat: Minus };
const tones = { up: textTones.positive, down: textTones.problem, flat: 'text-muted-foreground' };

export default function AnalyticsKpiCard({ item }: { item: KpiItem }) {
  const Icon = icons[item.direction];
  return (
    <div className="flex flex-col gap-1 rounded-card bg-muted/50 px-3 py-2.5 transition-colors duration-200 ease-in-out hover:bg-muted">
      <p className="truncate text-label text-muted-foreground">{item.label}</p>
      <p className={cn('text-[15px] font-semibold tabular-nums md:text-title', textTones.count)}>{item.value}</p>
      {item.delta ? (
        <p className={cn('flex items-center gap-1 text-micro tabular-nums', tones[item.tone])}>
          <Icon className="size-3" aria-hidden="true" />
          {item.delta}
        </p>
      ) : <p className="text-micro text-transparent" aria-hidden="true">.</p>}
    </div>
  );
}
