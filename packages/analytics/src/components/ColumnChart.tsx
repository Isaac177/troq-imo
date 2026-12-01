import { cn } from '@mungini/ui-web';
import type { ColumnItem } from '../types/analytics';

type Props = { items: ColumnItem[]; labelEvery?: number };

export default function ColumnChart({ items, labelEvery = 1 }: Props) {
  const peak = Math.max(1, ...items.map((item) => item.value));
  return (
    <ul className="flex h-36 items-end gap-1" role="list">
      {items.map((item, index) => (
        <li key={item.key} title={`${item.label}: ${item.display}`} aria-label={`${item.label}: ${item.display}`} className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
          <span className="pointer-events-none absolute -top-5 z-10 rounded-md bg-foreground px-1.5 py-0.5 text-micro tabular-nums text-background opacity-0 transition-opacity duration-200 ease-in-out group-hover:opacity-100">{item.display}</span>
          <div className="flex w-full flex-1 items-end">
            <div className={cn('w-full rounded-t-md transition-all duration-300 ease-in-out group-hover:opacity-80', item.active ? 'bg-tone-count' : 'bg-muted-foreground/40')} style={{ height: `${Math.max(item.value > 0 ? 4 : 1, (item.value / peak) * 100)}%` }} />
          </div>
          <span className={cn('text-micro tabular-nums text-muted-foreground', index % labelEvery !== 0 && 'invisible')}>{item.label}</span>
        </li>
      ))}
    </ul>
  );
}
