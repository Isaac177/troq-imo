import { CircleCheck, Lightbulb, TriangleAlert } from 'lucide-react';
import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { TipItem } from '../types/analytics';

const icons = {
  warn: { icon: TriangleAlert, tone: textTones.attention },
  good: { icon: CircleCheck, tone: textTones.positive },
  info: { icon: Lightbulb, tone: textTones.identity },
};

export default function AnalyticsTips({ items, empty }: { items: TipItem[]; empty: string }) {
  if (items.length === 0) return <p className="text-body text-muted-foreground">{empty}</p>;
  return (
    <ul className="flex flex-col divide-y divide-border">
      {items.map((item) => {
        const style = icons[item.tone as keyof typeof icons] ?? icons.info;
        const Icon = style.icon;
        return (
          <li key={item.code} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
            <Icon className={cn('mt-0.5 size-4 shrink-0', style.tone)} aria-hidden="true" />
            <p className="text-body text-foreground">{item.text}</p>
          </li>
        );
      })}
    </ul>
  );
}
