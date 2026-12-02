import { cn, Num, StatusDot, type TableColumn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { DocumentType } from '@/types/documentTypes/documentTypes';

type Translate = (key: string, options?: Record<string, unknown>) => string;

export const documentTypeColumns = (translate: Translate, nameOf: (row: DocumentType) => string): TableColumn<DocumentType>[] => [
  {
    key: 'type',
    header: translate('columns.type'),
    cell: (row) => (
      <div className="min-w-0">
        <p className={cn(textTones.identity, 'truncate font-medium')}>{nameOf(row)}</p>
        <p className="truncate text-label text-muted-foreground">{row.code}</p>
      </div>
    ),
  },
  { key: 'properties', header: translate('columns.properties'), hideBelow: 'sm', align: 'right', cell: (row) => <span className={cn(textTones.count, 'tabular-nums')}><Num value={row.propertyCount} /></span> },
  { key: 'order', header: translate('columns.order'), hideBelow: 'md', align: 'right', cell: (row) => <span className="tabular-nums"><Num value={row.sortOrder} /></span> },
  { key: 'state', header: translate('columns.state'), hideBelow: 'sm', cell: (row) => <StatusDot tone={row.active ? 'success' : 'muted'} label={translate(row.active ? 'states.ACTIVE' : 'states.RETIRED')} /> },
];
