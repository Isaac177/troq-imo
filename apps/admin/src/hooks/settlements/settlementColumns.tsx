import { cn, Num } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { StatusDot, type TableColumn } from '@mungini/ui-web';
import { settlementClock, settlementMoney, settlementPeriod, settlementStateLabel } from '@/hooks/settlements/settlementFormat';
import type { SettlementTranslate } from '@/hooks/settlements/useSettlementCopy';
import { SETTLEMENT_STATE_TONES, type Settlement, type SettlementState } from '@/types/settlements/settlements';

type Args = { translate: SettlementTranslate; language: string; timezone: string };

export const buildSettlementColumns = ({ translate, language, timezone }: Args): TableColumn<Settlement>[] => {
  const toneOf = (state: string) => SETTLEMENT_STATE_TONES[state as SettlementState] ?? 'neutral';

  return [
    {
      key: 'reference',
      header: translate('colReference'),
      cell: (row) => (
        <div className="min-w-0">
          <p className={cn(textTones.identity, 'truncate font-medium')}>{row.reference}</p>
          <p className="mt-0.5 text-label whitespace-nowrap tabular-nums text-muted-foreground sm:hidden">{settlementPeriod(row.periodFrom, row.periodTo)}</p>
          <div className="mt-0.5 sm:hidden">
            <StatusDot tone={toneOf(row.state)} label={settlementStateLabel(translate, row.state)} />
          </div>
        </div>
      ),
    },
    {
      key: 'period',
      header: translate('colPeriod'),
      hideBelow: 'sm',
      cell: (row) => <span className="whitespace-nowrap tabular-nums">{settlementPeriod(row.periodFrom, row.periodTo)}</span>,
    },
    {
      key: 'reservations',
      header: translate('colReservations'),
      align: 'right',
      hideBelow: 'sm',
      cell: (row) => <span className="tabular-nums"><Num value={row.reservationCount} /></span>,
    },
    {
      key: 'commission',
      header: translate('colCommission'),
      align: 'right',
      cell: (row) => <span className="whitespace-nowrap tabular-nums">{settlementMoney(row.commissionTotal, language)}</span>,
    },
    {
      key: 'state',
      header: translate('colState'),
      hideBelow: 'sm',
      cell: (row) => <StatusDot tone={toneOf(row.state)} label={settlementStateLabel(translate, row.state)} />,
    },
    {
      key: 'payment',
      header: translate('colPayment'),
      hideBelow: 'sm',
      cell: (row) => <span className="block max-w-[180px] truncate">{row.paymentRef || translate('notProvided')}</span>,
    },
    {
      key: 'updated',
      header: translate('colUpdated'),
      hideBelow: 'sm',
      cell: (row) => <span className="whitespace-nowrap tabular-nums">{settlementClock(row.updatedAt, timezone)}</span>,
    },
  ];
};
