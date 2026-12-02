import { cn, Num, StatusDot, type TableColumn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { Region } from '@/types/regions/regions';

type Translate = (key: string, options?: Record<string, unknown>) => string;
type Names = { region: (row: Region) => string; parent: (row: Region) => string; city: (code: string) => string };

export const regionColumns = (translate: Translate, names: Names): TableColumn<Region>[] => [
  {
    key: 'region',
    header: translate('columns.region'),
    cell: (row) => (
      <div className="min-w-0">
        <p className={cn(textTones.identity, 'truncate font-medium')}>{names.region(row)}</p>
        <p className="truncate text-label text-muted-foreground">{translate(`levels.${row.level}`)}{names.parent(row) ? ` · ${names.parent(row)}` : ''}</p>
      </div>
    ),
  },
  { key: 'city', header: translate('columns.city'), hideBelow: 'md', cell: (row) => <span className={textTones.place}>{names.city(row.cityCode)}</span> },
  { key: 'level', header: translate('columns.level'), hideBelow: 'md', cell: (row) => translate(`levels.${row.level}`) },
  { key: 'parent', header: translate('columns.parent'), hideBelow: 'lg', cell: (row) => <span className="text-muted-foreground">{names.parent(row) || translate('noParent')}</span> },
  { key: 'position', header: translate('columns.position'), hideBelow: 'lg', align: 'right', cell: (row) => <span className="tabular-nums"><Num value={row.position} /></span> },
  { key: 'state', header: translate('columns.state'), hideBelow: 'sm', cell: (row) => <StatusDot tone={row.active ? 'success' : 'muted'} label={translate(row.active ? 'states.active' : 'states.inactive')} /> },
];
