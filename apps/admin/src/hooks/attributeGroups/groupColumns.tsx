import { cn, StatusDot, type TableColumn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { AttributeGroup } from '@/types/attributeGroups/groups';

type Translate = (key: string, options?: Record<string, unknown>) => string;

export const groupColumns = (translate: Translate): TableColumn<AttributeGroup>[] => [
  {
    key: 'group',
    header: translate('columns.group'),
    cell: (row) => (
      <div className="min-w-0">
        <p className={cn(textTones.identity, 'truncate font-medium')}>{row.label || row.key}</p>
        <p className="truncate text-label text-muted-foreground">{row.key}</p>
      </div>
    ),
  },
  { key: 'position', header: translate('columns.position'), hideBelow: 'sm', cell: (row) => row.position },
  { key: 'state', header: translate('columns.state'), hideBelow: 'sm', cell: (row) => <StatusDot tone={row.status === 'ACTIVE' ? 'success' : 'muted'} label={translate(`states.${row.status}`)} /> },
];
