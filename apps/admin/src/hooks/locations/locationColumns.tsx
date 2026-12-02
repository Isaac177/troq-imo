import { cn, Num, StatusDot, type TableColumn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import LocationNameCell from '@/components/locations/LocationNameCell';
import type { LocationRow } from '@/types/locations/locations';

type Translate = (key: string, options?: Record<string, unknown>) => string;
type Args = {
  translate: Translate;
  nameOf: (row: LocationRow) => string;
  isExpanded: (key: string) => boolean;
  isLoading: (code: string) => boolean;
  toggle: (key: string, isCity: boolean) => void;
};

const levelOf = (row: LocationRow) => (row.kind === 'city' ? 'CITY' : row.region.level);
const activeOf = (row: LocationRow) => (row.kind === 'city' ? row.city.active : row.region.active);

export const locationColumns = ({ translate, nameOf, isExpanded, isLoading, toggle }: Args): TableColumn<LocationRow>[] => [
  {
    key: 'location',
    header: translate('columns.location'),
    cell: (row) => (
      <LocationNameCell
        depth={row.depth}
        level={levelOf(row)}
        name={nameOf(row)}
        subtitle={row.kind === 'city' ? `${row.city.code} · ${row.city.timezone}` : row.region.slug}
        mobileSubtitle={`${translate(`levels.${levelOf(row)}`)} · ${translate(activeOf(row) ? 'states.active' : 'states.inactive')}`}
        expandable={row.expandable}
        expanded={isExpanded(row.key)}
        loading={row.kind === 'city' && isLoading(row.key)}
        onToggle={() => toggle(row.key, row.kind === 'city')}
        toggleLabel={translate(isExpanded(row.key) ? 'actions.collapse' : 'actions.expand')}
      />
    ),
  },
  { key: 'type', header: translate('columns.type'), hideBelow: 'md', cell: (row) => <span className={textTones.place}>{translate(`levels.${levelOf(row)}`)}</span> },
  {
    key: 'places',
    header: translate('columns.places'),
    align: 'right',
    hideBelow: 'sm',
    cell: (row) => (row.places === null ? <span className="text-muted-foreground">-</span> : <span className={cn(textTones.count, 'tabular-nums')}><Num value={row.places} /></span>),
  },
  { key: 'state', header: translate('columns.state'), hideBelow: 'sm', cell: (row) => <StatusDot tone={activeOf(row) ? 'success' : 'muted'} label={translate(activeOf(row) ? 'states.active' : 'states.inactive')} /> },
];
