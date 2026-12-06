import { StatusDot, cn, type TableColumn } from '@mungini/ui-web';
import { formatDateTime } from '@mungini/utils';
import NameCell from '@/components/table/NameCell';
import type { SessionRow } from '@/types/insights/insights';
import { formatDuration } from '@/utils/insights/format';

export const sessionColumns = (t: (key: string) => string, timezone: string): TableColumn<SessionRow>[] => {
  const cell = 'py-1.5 whitespace-nowrap';
  return [
    {
      key: 'visitor',
      header: t('sessions.visitor'),
      className: cn(cell, 'max-w-[200px] truncate'),
      cell: (row) => (row.userId ? <NameCell name={row.userName ?? row.userId} userId={row.userId} /> : <span className="text-muted-foreground">{t('sessions.anonymous')}</span>),
    },
    { key: 'state', header: t('sessions.state'), className: cell, cell: (row) => <StatusDot tone={row.active ? 'success' : 'muted'} label={t(row.active ? 'sessions.live' : 'sessions.ended')} /> },
    { key: 'platform', header: t('sessions.platform'), hideBelow: 'sm', className: cell, cell: (row) => <span className="text-muted-foreground">{t(`platforms.${row.platform}`)}</span> },
    { key: 'screen', header: t('sessions.lastScreen'), hideBelow: 'md', className: cn(cell, 'max-w-[180px] truncate text-muted-foreground'), cell: (row) => row.lastScreen ?? '' },
    { key: 'events', header: t('sessions.events'), hideBelow: 'sm', align: 'right', className: cn(cell, 'tabular-nums'), cell: (row) => row.eventCount },
    { key: 'duration', header: t('sessions.duration'), hideBelow: 'md', className: cn(cell, 'tabular-nums'), cell: (row) => formatDuration(row.durationSeconds) },
    { key: 'last', header: t('sessions.lastActive'), className: cn(cell, 'tabular-nums'), cell: (row) => formatDateTime(row.lastEventAt, timezone) },
  ];
};
