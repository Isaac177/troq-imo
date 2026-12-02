import { cn, Num, StatusDot, type TableColumn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import CatalogThumb from '@/components/catalogImages/CatalogThumb';
import type { PropertyType } from '@/types/propertyTypes/propertyTypes';

type Translate = (key: string, options?: Record<string, unknown>) => string;

export const propertyTypeColumns = (translate: Translate, nameOf: (row: PropertyType) => string): TableColumn<PropertyType>[] => [
  {
    key: 'type',
    header: translate('columns.type'),
    cell: (row) => {
      return (
        <div className="flex min-w-0 items-center gap-2">
          <CatalogThumb icon={row.icon} imageUrl={row.imageUrl} />
          <div className="min-w-0">
            <p className={cn(textTones.identity, 'truncate font-medium')}>{nameOf(row)}</p>
            <p className="truncate text-label text-muted-foreground">{row.code}</p>
          </div>
        </div>
      );
    },
  },
  { key: 'fields', header: translate('columns.fields'), hideBelow: 'sm', align: 'right', cell: (row) => <span className={cn(textTones.count, 'tabular-nums')}><Num value={row.fields.length} /></span> },
  { key: 'properties', header: translate('columns.properties'), hideBelow: 'md', align: 'right', cell: (row) => <span className={cn(textTones.count, 'tabular-nums')}><Num value={row.propertyCount} /></span> },
  { key: 'order', header: translate('columns.order'), hideBelow: 'lg', align: 'right', cell: (row) => <span className="tabular-nums"><Num value={row.sortOrder} /></span> },
  { key: 'state', header: translate('columns.state'), hideBelow: 'sm', cell: (row) => <StatusDot tone={row.active ? 'success' : 'muted'} label={translate(row.active ? 'states.ACTIVE' : 'states.RETIRED')} /> },
];
