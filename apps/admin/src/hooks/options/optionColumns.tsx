import { cn, Num, StatusDot, type TableColumn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { OptionItem } from '@/types/options/options';

type Translate = (key: string, options?: Record<string, unknown>) => string;

export const optionColumns = (translate: Translate): TableColumn<OptionItem>[] => [
  {
    key: 'option',
    header: translate('columns.option'),
    cell: (row) => (
      <div className="min-w-0">
        <p className={cn(textTones.identity, 'truncate font-medium')}>{row.label || row.code}</p>
        <p className="truncate text-label text-muted-foreground">{row.code}{row.parentCode ? ` · ${row.parentCode}` : ''}</p>
      </div>
    ),
  },
  { key: 'parent', header: translate('columns.parent'), hideBelow: 'md', cell: (row) => (row.parentCode ? <span className={textTones.place}>{row.parentCode}</span> : <span className="text-muted-foreground">{translate('noParent')}</span>) },
  { key: 'position', header: translate('columns.position'), hideBelow: 'sm', align: 'right', cell: (row) => <span className="tabular-nums"><Num value={row.position} /></span> },
  { key: 'state', header: translate('columns.state'), hideBelow: 'sm', cell: (row) => <StatusDot tone={row.status === 'ACTIVE' ? 'success' : 'muted'} label={translate(`states.${row.status}`)} /> },
];
