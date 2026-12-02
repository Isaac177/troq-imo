import { cn, StatusDot, type TableColumn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { AttributeDefinition } from '@/types/attributes/definitions';

type Translate = (key: string, options?: Record<string, unknown>) => string;

export const definitionColumns = (translate: Translate, groupName: (key: string) => string): TableColumn<AttributeDefinition>[] => [
  {
    key: 'attribute',
    header: translate('columns.attribute'),
    cell: (row) => (
      <div className="min-w-0">
        <p className={cn(textTones.identity, 'truncate font-medium')}>{row.label || row.key}</p>
        <p className="hidden truncate text-label text-muted-foreground sm:block">{row.key}</p>
        <p className="truncate text-label text-muted-foreground sm:hidden">{translate(`types.${row.valueType}`)} · {translate(`states.${row.status}`)}</p>
      </div>
    ),
  },
  { key: 'type', header: translate('columns.type'), hideBelow: 'sm', cell: (row) => translate(`types.${row.valueType}`) },
  { key: 'group', header: translate('columns.group'), hideBelow: 'md', cell: (row) => <span className={textTones.place}>{groupName(row.groupKey)}</span> },
  { key: 'filter', header: translate('columns.filter'), hideBelow: 'md', cell: (row) => <span className="text-muted-foreground">{translate(`filters.${row.filterable}`)}</span> },
  { key: 'state', header: translate('columns.state'), hideBelow: 'sm', cell: (row) => <StatusDot tone={row.status === 'ACTIVE' ? 'success' : 'muted'} label={translate(`states.${row.status}`)} /> },
];
