import type { TableColumn } from '@mungini/ui-web';
import type { AnalyticsFormat } from './useAnalyticsFormat';
import type { AnalyticsProperty } from '../types/analytics';

export const useAnalyticsPropertyColumns = (format: AnalyticsFormat): TableColumn<AnalyticsProperty>[] => [
  {
    key: 'property',
    header: format.translate('propertyColumns.property'),
    cell: (row) => <p className="truncate font-medium text-foreground">{row.propertyId ? format.pick(row.nameEn, row.nameFr) : format.translate('standalone')}</p>,
  },
  { key: 'posts', header: format.translate('propertyColumns.posts'), hideBelow: 'sm', align: 'right', cell: (row) => <span className="tabular-nums">{format.number(row.posts)}</span> },
  { key: 'impressions', header: format.translate('propertyColumns.impressions'), hideBelow: 'md', align: 'right', cell: (row) => <span className="tabular-nums">{format.number(row.impressions)}</span> },
  { key: 'views', header: format.translate('propertyColumns.views'), align: 'right', cell: (row) => <span className="tabular-nums">{format.number(row.views)}</span> },
  { key: 'contacts', header: format.translate('propertyColumns.contacts'), hideBelow: 'sm', align: 'right', cell: (row) => <span className="tabular-nums">{format.number(row.contacts)}</span> },
  { key: 'messages', header: format.translate('propertyColumns.messages'), align: 'right', cell: (row) => <span className="tabular-nums">{format.number(row.inquiries)}</span> },
];
