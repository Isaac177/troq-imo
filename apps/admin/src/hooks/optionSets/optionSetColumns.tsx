import { cn, Num, StatusDot, type TableColumn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { OptionSet } from '@/types/optionSets/optionSets';

type Translate = (key: string, options?: Record<string, unknown>) => string;

export const optionSetColumns = (translate: Translate): TableColumn<OptionSet>[] => [
  {
    key: 'set',
    header: translate('columns.set'),
    cell: (row) => (
      <div className="min-w-0">
        <p className={cn(textTones.identity, 'truncate font-medium')}>{row.key}</p>
        <p className="truncate text-label text-muted-foreground sm:hidden">{translate('optionCount', { count: row.optionCount })} · {translate(`states.${row.status}`)}</p>
      </div>
    ),
  },
  { key: 'options', header: translate('columns.options'), hideBelow: 'sm', align: 'right', cell: (row) => <span className={cn(textTones.count, 'tabular-nums')}><Num value={row.optionCount} /></span> },
  { key: 'state', header: translate('columns.state'), hideBelow: 'sm', cell: (row) => <StatusDot tone={row.status === 'ACTIVE' ? 'success' : 'muted'} label={translate(`states.${row.status}`)} /> },
];
