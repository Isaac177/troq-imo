import { cn, Num, StatusDot, type TableColumn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { CategoryMount } from '@/types/categories/mounts';

type Translate = (key: string, options?: Record<string, unknown>) => string;

const requiredTone = (value: string) => (value === 'ALWAYS' ? 'danger' : value === 'ON_PUBLISH' ? 'warning' : 'muted');

export const mountColumns = (translate: Translate): TableColumn<CategoryMount>[] => [
  {
    key: 'attribute',
    header: translate('attributes.columns.attribute'),
    cell: (row) => (
      <div className="min-w-0">
        <p className={cn(textTones.identity, 'truncate font-medium')}>{row.label || row.attributeKey || row.groupKey}</p>
        <p className="truncate text-label text-muted-foreground">
          {row.attributeKey ? row.attributeKey : translate('attributes.groupTag', { key: row.groupKey ?? '' })}
          <span className="sm:hidden"> · {translate(`attributes.required.${row.required}`)}</span>
        </p>
      </div>
    ),
  },
  {
    key: 'required',
    header: translate('attributes.columns.required'),
    hideBelow: 'sm',
    cell: (row) => <StatusDot tone={requiredTone(row.required)} label={translate(`attributes.required.${row.required}`)} />,
  },
  {
    key: 'card',
    header: translate('attributes.columns.card'),
    hideBelow: 'md',
    cell: (row) => <span className="text-muted-foreground">{translate(row.showOnCard ? 'attributes.yes' : 'attributes.no')}</span>,
  },
  {
    key: 'detail',
    header: translate('attributes.columns.detail'),
    hideBelow: 'md',
    cell: (row) => <span className="text-muted-foreground">{translate(row.showOnDetail ? 'attributes.yes' : 'attributes.no')}</span>,
  },
  {
    key: 'filter',
    header: translate('attributes.columns.filter'),
    align: 'right',
    hideBelow: 'md',
    cell: (row) => (row.filterPosition == null ? <span className="text-muted-foreground">-</span> : <span className="tabular-nums"><Num value={row.filterPosition} /></span>),
  },
  {
    key: 'state',
    header: translate('attributes.columns.state'),
    hideBelow: 'sm',
    cell: (row) => <StatusDot tone={row.excluded ? 'warning' : 'success'} label={translate(row.excluded ? 'attributes.excluded' : 'attributes.applied')} />,
  },
];
