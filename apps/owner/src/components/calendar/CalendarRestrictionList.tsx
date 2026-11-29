import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { Trash2 } from 'lucide-react';
import { Button } from '@mungini/ui-web';

type Row = { id: string; name: string; value: number | null | undefined; start: string; end: string };

type Props = { rows: Row[]; empty: string; removeLabel?: string; onRemove?: (row: Row) => void };

export default function CalendarRestrictionList({ rows, empty, removeLabel, onRemove }: Props) {
  if (rows.length === 0) return <p className="text-body text-muted-foreground">{empty}</p>;
  return (
    <ul className="divide-y divide-border">
      {rows.map((row) => (
        <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-body">
          <span className="min-w-0">
            <span className={cn(textTones.identity, 'block truncate font-medium')}>{row.name}{row.value === null || row.value === undefined ? '' : ` · ${row.value}`}</span>
            <span className="block truncate text-label tabular-nums text-muted-foreground">{row.start || '—'} – {row.end || '—'}</span>
          </span>
          {onRemove && removeLabel ? <Button size="sm" variant="outlineDanger" icon={<Trash2 />} collapseLabel aria-label={removeLabel} title={removeLabel} onClick={() => onRemove(row)}>{removeLabel}</Button> : null}
        </li>
      ))}
    </ul>
  );
}
