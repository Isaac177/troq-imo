import { cn, Num } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { StatusDot, type TableColumn } from '@mungini/ui-web';
import { amenityIcon } from './amenityIcons';
import type { AdminAmenity, AdminAmenityGroup } from '@/types/amenities/amenities';

type Translate = (key: string, options?: Record<string, unknown>) => string;

type ColumnArgs = {
  translate: Translate;
  statusLabel: (active: boolean) => string;
  formatTimestamp: (value: string) => string;
};

type AmenityColumnArgs = ColumnArgs & { groupName: (code: string) => string };

export const amenityColumns = ({ translate, statusLabel, formatTimestamp, groupName }: AmenityColumnArgs): TableColumn<AdminAmenity>[] => [
  {
    key: 'amenity',
    header: translate('columns.amenity'),
    cell: (row) => {
      const Icon = amenityIcon(row.icon);
      return (
        <div className="flex min-w-0 items-center gap-2">
          <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div className="min-w-0">
            <p className={cn(textTones.identity, 'truncate font-medium')}>{row.name}</p>
            <p className="hidden truncate text-label text-muted-foreground sm:block">{row.code}</p>
            <p className="truncate text-label text-muted-foreground sm:hidden">{groupName(row.groupCode)} · {statusLabel(row.active)}</p>
          </div>
        </div>
      );
    },
  },
  { key: 'group', header: translate('columns.group'), hideBelow: 'sm', cell: (row) => groupName(row.groupCode) },
  { key: 'order', header: translate('columns.order'), align: 'right', hideBelow: 'sm', cell: (row) => <span className="tabular-nums"><Num value={row.sortOrder} /></span> },
  { key: 'state', header: translate('columns.state'), hideBelow: 'sm', cell: (row) => <StatusDot tone={row.active ? 'success' : 'muted'} label={statusLabel(row.active)} /> },
  { key: 'updated', header: translate('columns.updated'), hideBelow: 'sm', cell: (row) => <span className="whitespace-nowrap tabular-nums text-muted-foreground">{formatTimestamp(row.updatedAt)}</span> },
];

export const groupColumns = ({ translate, statusLabel, formatTimestamp }: ColumnArgs): TableColumn<AdminAmenityGroup>[] => [
  {
    key: 'group',
    header: translate('columns.group'),
    cell: (row) => (
      <div className="min-w-0">
        <p className={cn(textTones.identity, 'truncate font-medium')}>{row.name}</p>
        <p className="hidden truncate text-label text-muted-foreground sm:block">{row.code}</p>
        <p className="truncate text-label text-muted-foreground sm:hidden">{statusLabel(row.active)}</p>
      </div>
    ),
  },
  { key: 'amenityCount', header: translate('columns.amenityCount'), align: 'right', cell: (row) => <span className="tabular-nums"><Num value={row.amenityCount} /></span> },
  { key: 'order', header: translate('columns.order'), align: 'right', hideBelow: 'sm', cell: (row) => <span className="tabular-nums"><Num value={row.sortOrder} /></span> },
  { key: 'state', header: translate('columns.state'), hideBelow: 'sm', cell: (row) => <StatusDot tone={row.active ? 'success' : 'muted'} label={statusLabel(row.active)} /> },
  { key: 'updated', header: translate('columns.updated'), hideBelow: 'sm', cell: (row) => <span className="whitespace-nowrap tabular-nums text-muted-foreground">{formatTimestamp(row.updatedAt)}</span> },
];
