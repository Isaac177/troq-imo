import { RecordNumber, StatusDot, cn, type TableColumn } from '@mungini/ui-web';
import { formatDateTime } from '@mungini/utils';
import NameCell from '@/components/table/NameCell';
import type { TrashItem } from '@/types/trash/trash';
import type { TrashLabels } from './useTrashLabels';

export const trashColumns = (labels: TrashLabels, timezone: string): TableColumn<TrashItem>[] => {
  const t = labels.t;
  const cell = 'py-1.5 whitespace-nowrap';
  return [
    { key: 'record', header: t('columns.number'), className: cell, cell: (row) => <RecordNumber value={row.recordNumber} /> },
    { key: 'kind', header: t('columns.kind'), hideBelow: 'sm', className: cell, cell: (row) => <StatusDot tone="muted" label={t(`kinds.${row.kind}`)} /> },
    {
      key: 'title',
      header: t('columns.title'),
      className: cn(cell, 'max-w-[220px] truncate'),
      cell: (row) => (row.kind === 'owner' ? <NameCell name={row.title} ownerId={row.id} /> : <span className="truncate font-medium">{row.title}</span>),
    },
    { key: 'before', header: t('columns.before'), hideBelow: 'lg', className: cell, cell: (row) => <span className="text-muted-foreground">{row.status}</span> },
    { key: 'by', header: t('columns.by'), hideBelow: 'md', className: cn(cell, 'max-w-[160px] truncate'), cell: (row) => <NameCell name={row.deletedByName ?? t('hostName')} userId={row.deletedBy} /> },
    { key: 'reason', header: t('columns.reason'), hideBelow: 'lg', className: cn(cell, 'max-w-[220px] truncate text-muted-foreground'), cell: (row) => row.deletionReason ?? '' },
    { key: 'date', header: t('columns.date'), className: cell, cell: (row) => <span className="tabular-nums">{formatDateTime(row.deletedAt, timezone)}</span> },
  ];
};
