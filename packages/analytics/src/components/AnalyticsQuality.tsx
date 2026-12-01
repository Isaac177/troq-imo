import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { KpiItem } from '../types/analytics';

const icons = { up: TrendingUp, down: TrendingDown, flat: Minus };
const tones = { up: textTones.positive, down: textTones.problem, flat: 'text-muted-foreground' };

export default function AnalyticsQuality({ items }: { items: KpiItem[] }) {
  return (
    <ul className="flex flex-col divide-y divide-border">
      {items.map((item) => {
        const Icon = icons[item.direction];
        return (
          <li key={item.key} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
            <span className="min-w-0 truncate text-body text-foreground">{item.label}</span>
            <span className="flex shrink-0 items-center gap-3">
              {item.delta ? <span className={cn('flex items-center gap-1 text-label tabular-nums', tones[item.tone])}><Icon className="size-3.5" aria-hidden="true" />{item.delta}</span> : null}
              <span className="min-w-14 text-right text-body font-medium tabular-nums text-foreground">{item.value}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
