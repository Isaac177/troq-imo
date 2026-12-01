import { StatusDot, type TableColumn } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import type { AnalyticsFormat } from './useAnalyticsFormat';
import type { AnalyticsPost } from '../types/analytics';

export const useAnalyticsPostColumns = (format: AnalyticsFormat): TableColumn<AnalyticsPost>[] => [
  {
    key: 'post',
    header: format.translate('postColumns.post'),
    cell: (row) => (
      <div className="min-w-0">
        <p className="truncate font-medium text-foreground">{format.pick(row.titleEn, row.titleFr)}</p>
        <div className="flex flex-wrap items-center gap-x-2 text-label text-muted-foreground">
          <span>{format.lookup('kinds', row.offerKind)}</span>
          <StatusDot tone={statusToneFor(row.status)} label={format.lookup('statuses', row.status)} />
        </div>
      </div>
    ),
  },
  { key: 'views', header: format.translate('postColumns.views'), align: 'right', cell: (row) => <span className="tabular-nums">{format.number(row.views)}</span> },
  { key: 'visitors', header: format.translate('postColumns.visitors'), hideBelow: 'sm', align: 'right', cell: (row) => <span className="tabular-nums">{format.number(row.visitors)}</span> },
  { key: 'time', header: format.translate('postColumns.time'), hideBelow: 'md', align: 'right', cell: (row) => <span className="whitespace-nowrap tabular-nums">{format.duration(row.avgDwellSeconds)}</span> },
  { key: 'contacts', header: format.translate('postColumns.contacts'), hideBelow: 'sm', align: 'right', cell: (row) => <span className="tabular-nums">{format.number(row.contacts)}</span> },
  { key: 'messages', header: format.translate('postColumns.messages'), align: 'right', cell: (row) => <span className="tabular-nums">{format.number(row.inquiries)}</span> },
];
