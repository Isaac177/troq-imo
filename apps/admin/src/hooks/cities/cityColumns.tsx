import { cn, formatDay, StatusDot, type TableColumn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { City } from '@/types/cities/cities';

type Translate = (key: string, options?: Record<string, unknown>) => string;

export const cityColumns = (translate: Translate, nameOf: (row: City) => string): TableColumn<City>[] => [
  {
    key: 'city',
    header: translate('columns.city'),
    cell: (row) => (
      <div className="min-w-0">
        <p className={cn(textTones.identity, 'truncate font-medium')}>{nameOf(row)}</p>
        <p className="truncate text-label text-muted-foreground">{row.code}{row.loaded ? '' : ` · ${translate('notLoaded')}`}</p>
      </div>
    ),
  },
  { key: 'country', header: translate('columns.country'), hideBelow: 'md', cell: (row) => <span className={textTones.place}>{row.countryCode}</span> },
  { key: 'timezone', header: translate('columns.timezone'), hideBelow: 'md', cell: (row) => <span className="text-muted-foreground">{row.timezone}</span> },
  { key: 'language', header: translate('columns.language'), hideBelow: 'lg', cell: (row) => row.defaultLanguage.toUpperCase() },
  { key: 'launched', header: translate('columns.launched'), hideBelow: 'lg', cell: (row) => (row.launchedAt ? formatDay(row.launchedAt, row.timezone) : <span className="text-muted-foreground">{translate('notLaunched')}</span>) },
  { key: 'state', header: translate('columns.state'), hideBelow: 'sm', cell: (row) => <StatusDot tone={row.active ? 'success' : 'muted'} label={translate(row.active ? 'states.active' : 'states.inactive')} /> },
];
