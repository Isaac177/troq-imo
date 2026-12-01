import { cn } from '@mungini/ui-web';
import type { BarItem } from '../types/analytics';

type Props = { items: BarItem[]; tone?: string };

export default function BarList({ items, tone = 'bg-tone-count' }: Props) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item.key} className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate text-body text-foreground">{item.label}</span>
            <span className="shrink-0 text-label tabular-nums text-muted-foreground">{item.display}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted" role="presentation">
            <div className={cn('h-full rounded-full transition-all duration-300 ease-in-out', tone)} style={{ width: `${Math.max(item.value > 0 ? 2 : 0, item.share * 100)}%` }} />
          </div>
          {item.hint ? <p className="text-micro text-muted-foreground">{item.hint}</p> : null}
        </li>
      ))}
    </ul>
  );
}
