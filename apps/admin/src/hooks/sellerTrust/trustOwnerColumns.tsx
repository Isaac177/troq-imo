import { cn, formatDay, Num, StatusDot, type TableColumn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { TrustOwner } from '@/types/sellerTrust/sellerTrust';
import NameCell from '@/components/table/NameCell';

type Translate = (key: string, options?: Record<string, unknown>) => string;

const levelTone = (level: string) => (level === 'NONE' ? 'muted' : level === 'PHONE' ? 'info' : 'success');

export const trustOwnerColumns = (translate: Translate): TableColumn<TrustOwner>[] => [
  {
    key: 'owner',
    header: translate('columns.owner'),
    cell: (row) => (
      <div className="min-w-0">
        <NameCell name={row.displayName} ownerId={row.ownerId} className={textTones.identity} />
        <p className="truncate text-label text-muted-foreground">
          {translate(`kinds.${row.kind}`)}
          <span className="sm:hidden">{` · ${translate(`levels.${row.verificationLevel}`)}`}</span>
        </p>
      </div>
    ),
  },
  { key: 'level', header: translate('columns.level'), hideBelow: 'sm', cell: (row) => <StatusDot tone={levelTone(row.verificationLevel)} label={translate(`levels.${row.verificationLevel}`)} /> },
  { key: 'strikes', header: translate('columns.strikes'), align: 'right', cell: (row) => <span className={cn(row.activeStrikes > 0 ? 'text-destructive' : textTones.count, 'tabular-nums')}><Num value={row.activeStrikes} /></span> },
  {
    key: 'limit',
    header: translate('columns.limit'),
    hideBelow: 'sm',
    cell: (row) => (row.limitedUntil ? <StatusDot tone="warning" label={translate('limitedUntil', { date: formatDay(row.limitedUntil, 'UTC') })} /> : <span className="text-muted-foreground">{translate('notLimited')}</span>),
  },
  {
    key: 'response',
    header: translate('columns.response'),
    hideBelow: 'md',
    align: 'right',
    cell: (row) => (row.responseRate === null || row.responseRate === undefined ? <span className="text-muted-foreground">{translate('noResponseData')}</span> : <span className="tabular-nums"><Num value={Math.round(row.responseRate)} />%</span>),
  },
];
