import { cn } from '@mungini/ui-web';
import type { BarRow } from '@/types/insights/charts';

type Props = { rows: BarRow[]; tone?: string };

export default function KeyBars({ rows, tone = 'bg-tone-count' }: Props) {
  return (
    <ul className="flex flex-col gap-2.5">
      {rows.map((row) => (
        <li key={row.key} className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate text-body text-foreground">{row.label}</span>
            <span className="shrink-0 text-label tabular-nums text-muted-foreground">{row.display}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="presentation">
            <div className={cn('h-full rounded-full transition-all duration-300 ease-in-out', tone)} style={{ width: `${Math.max(row.value > 0 ? 2 : 0, row.share * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
