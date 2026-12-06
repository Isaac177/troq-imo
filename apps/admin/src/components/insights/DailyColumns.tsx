import { cn } from '@mungini/ui-web';
import type { ColumnRow } from '@/types/insights/charts';

type Props = { rows: ColumnRow[]; labelEvery?: number };

export default function DailyColumns({ rows, labelEvery = 1 }: Props) {
  const peak = Math.max(1, ...rows.map((row) => row.value));
  return (
    <ul className="flex h-32 items-end gap-1" role="list">
      {rows.map((row, index) => (
        <li key={row.key} title={`${row.label}: ${row.value}`} aria-label={`${row.label}: ${row.value}`} className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
          <span className="pointer-events-none absolute -top-5 z-10 rounded-md bg-foreground px-1.5 py-0.5 text-micro tabular-nums text-background opacity-0 transition-opacity duration-200 ease-in-out group-hover:opacity-100">{row.value}</span>
          <div className="flex w-full flex-1 items-end">
            <div className="w-full rounded-t-md bg-tone-count transition-all duration-300 ease-in-out group-hover:opacity-80" style={{ height: `${Math.max(row.value > 0 ? 4 : 1, (row.value / peak) * 100)}%` }} />
          </div>
          <span className={cn('text-micro tabular-nums text-muted-foreground', index % labelEvery !== 0 && 'invisible')}>{row.label}</span>
        </li>
      ))}
    </ul>
  );
}
