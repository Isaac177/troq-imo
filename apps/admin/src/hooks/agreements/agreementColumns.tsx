import { cn, Num } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { StatusDot, type TableColumn } from '@mungini/ui-web';
import { formatDateTime } from '@mungini/utils';
import { agreementStatusTone } from '@/hooks/agreements/agreementStatus';
import type { AgreementTranslate } from '@/hooks/agreements/useAgreementCopy';
import type { AgreementView } from '@/types/agreements/agreements';

type AgreementColumnInput = {
  translate: AgreementTranslate;
  french: boolean;
  timezone: string;
};

export const buildAgreementColumns = ({ translate, french, timezone }: AgreementColumnInput): TableColumn<AgreementView>[] => [
  {
    key: 'version',
    header: translate('version'),
    cell: (row) => <span className={cn(textTones.identity, 'tabular-nums font-medium')}><Num value={row.version} /></span>,
  },
  {
    key: 'titleEn',
    header: translate('titleEn'),
    hideBelow: french ? 'sm' : undefined,
    cell: (row) => <span className={cn(textTones.identity, 'line-clamp-2 break-words font-medium')}>{row.titleEn}</span>,
  },
  {
    key: 'titleFr',
    header: translate('titleFr'),
    hideBelow: french ? undefined : 'sm',
    cell: (row) => <span className={cn(textTones.identity, 'line-clamp-2 break-words font-medium')}>{row.titleFr}</span>,
  },
  {
    key: 'publishedAt',
    header: translate('publishedAt'),
    hideBelow: 'sm',
    cell: (row) => (
      <span className="whitespace-nowrap tabular-nums text-label text-muted-foreground">
        {row.publishedAt ? formatDateTime(row.publishedAt, timezone) : translate('notPublished')}
      </span>
    ),
  },
  {
    key: 'updatedAt',
    header: translate('updatedAt'),
    hideBelow: 'sm',
    cell: (row) => <span className="whitespace-nowrap tabular-nums text-label text-muted-foreground">{formatDateTime(row.updatedAt, timezone)}</span>,
  },
  {
    key: 'status',
    header: translate('status'),
    cell: (row) => <StatusDot tone={agreementStatusTone(row.status)} label={translate(`statuses.${row.status}`)} />,
  },
];
