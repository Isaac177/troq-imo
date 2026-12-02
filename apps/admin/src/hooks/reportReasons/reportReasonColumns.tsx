import { cn, Num, StatusDot, type TableColumn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { ReportReason } from '@/types/reportReasons/reportReasons';

type Translate = (key: string, options?: Record<string, unknown>) => string;

export const reportReasonColumns = (translate: Translate, nameOf: (row: ReportReason) => string): TableColumn<ReportReason>[] => [
  {
    key: 'reason',
    header: translate('columns.reason'),
    cell: (row) => (
      <div className="min-w-0">
        <p className={cn(textTones.identity, 'truncate font-medium')}>{nameOf(row)}</p>
        <p className="truncate text-label text-muted-foreground">{row.code}</p>
      </div>
    ),
  },
  {
    key: 'scope',
    header: translate('columns.scope'),
    hideBelow: 'md',
    cell: (row) => (row.categoryPath ? <span className={textTones.place}>{row.categoryPath}</span> : <span className="text-muted-foreground">{translate('allCategories')}</span>),
  },
  { key: 'reports', header: translate('columns.reports'), hideBelow: 'sm', align: 'right', cell: (row) => <span className={cn(textTones.count, 'tabular-nums')}><Num value={row.reportCount} /></span> },
  { key: 'order', header: translate('columns.order'), hideBelow: 'lg', align: 'right', cell: (row) => <span className="tabular-nums"><Num value={row.position} /></span> },
  { key: 'state', header: translate('columns.state'), hideBelow: 'sm', cell: (row) => <StatusDot tone={row.active ? 'success' : 'muted'} label={translate(row.active ? 'states.ACTIVE' : 'states.RETIRED')} /> },
];
