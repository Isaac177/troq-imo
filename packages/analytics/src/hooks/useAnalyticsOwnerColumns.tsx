import type { TableColumn } from '@mungini/ui-web';
import type { AnalyticsOwner } from '../types/analytics';
import type { AnalyticsFormat } from './useAnalyticsFormat';

export const useAnalyticsOwnerColumns = (format: AnalyticsFormat): TableColumn<AnalyticsOwner>[] => [
  { key: 'owner', header: format.translate('ownerColumns.owner'), cell: (row) => <p className="truncate font-medium text-foreground">{row.displayName || row.ownerId}</p> },
  { key: 'posts', header: format.translate('ownerColumns.posts'), hideBelow: 'sm', align: 'right', cell: (row) => <span className="tabular-nums">{format.number(row.posts)}</span> },
  { key: 'impressions', header: format.translate('ownerColumns.impressions'), hideBelow: 'md', align: 'right', cell: (row) => <span className="tabular-nums">{format.number(row.impressions)}</span> },
  { key: 'views', header: format.translate('ownerColumns.views'), align: 'right', cell: (row) => <span className="tabular-nums">{format.number(row.views)}</span> },
  { key: 'contacts', header: format.translate('ownerColumns.contacts'), hideBelow: 'sm', align: 'right', cell: (row) => <span className="tabular-nums">{format.number(row.contacts)}</span> },
  { key: 'messages', header: format.translate('ownerColumns.messages'), align: 'right', cell: (row) => <span className="tabular-nums">{format.number(row.inquiries)}</span> },
];
