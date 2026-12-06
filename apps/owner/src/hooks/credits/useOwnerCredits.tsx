import { cn, RecordNumber } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import type { TableColumn } from '@mungini/ui-web';
import { formatCdf, formatDateTime, formatNumber } from '@mungini/utils';
import { getCreditLedger, getCreditSummary, listCities } from '@/services/credits/credits.api';
import type { CreditLedgerRow, CreditSummary } from '@/types/credits/credits';

const PAGE_SIZE = 10;
const TYPES = ['TOPUP', 'COMMISSION', 'REFUND', 'ADJUSTMENT'];

export const useOwnerCredits = () => {
  const { t, i18n } = useTranslation('ownerCredits');
  const { t: th } = useTranslation('owner');
  const translate = t as unknown as (key: string) => string;
  const translateOwner = th as unknown as (key: string) => string;
  const { session, client, city } = useSession();
  const owners = session?.owners ?? [];
  const [ownerId, setOwnerId] = useState(owners[0]?.ownerId ?? '');
  const [summary, setSummary] = useState<CreditSummary | null>(null);
  const [rows, setRows] = useState<CreditLedgerRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timezone, setTimezone] = useState('UTC');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!owners.some((owner) => owner.ownerId === ownerId)) setOwnerId(owners[0]?.ownerId ?? '');
  }, [owners, ownerId]);

  useEffect(() => {
    let active = true;
    void listCities(client).then(({ data }) => {
      const match = data?.data.find((item) => item.code === city);
      if (active && match) setTimezone(match.timezone);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, city]);

  useEffect(() => {
    if (!ownerId) return;
    let active = true;
    setLoading(true);
    setError(null);
    void Promise.all([getCreditSummary(client, ownerId), getCreditLedger(client, ownerId, page, PAGE_SIZE)]).then(([summaryResult, ledgerResult]) => {
      if (!active) return;
      setLoading(false);
      if (summaryResult.error || ledgerResult.error || !summaryResult.data || !ledgerResult.data) {
        setError(translate('error'));
        setSummary(null);
        setRows([]);
        setTotal(0);
        return;
      }
      setSummary(summaryResult.data);
      setRows(ledgerResult.data.items);
      setTotal(ledgerResult.data.total);
    });
    return () => {
      active = false;
    };
  }, [client, ownerId, page, translate, reloadKey]);

  const typeLabel = (value: string) => (TYPES.includes(value) ? translate(`types.${value}`) : value);
  const columns: TableColumn<CreditLedgerRow>[] = [
    {
      key: 'date',
      header: translate('date'),
      hideBelow: 'sm',
      cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatDateTime(row.createdAt, timezone)}</span>,
    },
    {
      key: 'type',
      header: translate('type'),
      cell: (row) => (
        <div className="min-w-0">
          <p className={cn(textTones.identity, 'font-medium')}>{typeLabel(row.entryType)}</p>
          <RecordNumber value={row.recordNumber} />
          <p className="truncate text-label text-muted-foreground">{row.note || row.reservationReference || row.paymentRef || ''}</p>
          <p className="text-label tabular-nums text-muted-foreground sm:hidden">{formatDateTime(row.createdAt, timezone)}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: translate('amount'),
      align: 'right',
      cell: (row) => <span className="tabular-nums">{formatCdf(row.amount, i18n.language)}</span>,
    },
    {
      key: 'balanceAfter',
      header: translate('balanceAfter'),
      align: 'right',
      hideBelow: 'sm',
      cell: (row) => <span className="tabular-nums">{formatCdf(row.balanceAfter, i18n.language)}</span>,
    },
  ];

  const statusTone: 'danger' | 'warning' | 'success' = summary?.enabled === false ? 'danger' : summary?.low ? 'warning' : 'success';
  return {
    timezone,
    refresh: () => setReloadKey((value) => value + 1),
    owners,
    hasOwner: owners.length > 0,
    ownerId,
    setOwnerId,
    summary,
    rows,
    total,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    loading,
    error,
    columns,
    statusTone,
    balance: summary ? formatCdf(summary.balance, i18n.language) : '',
    rate: summary ? `${formatNumber(summary.rateBps / 100, i18n.language, 2)}%` : '',
    threshold: summary ? formatCdf(summary.lowThreshold / 100, i18n.language) : '',
    status: summary ? (summary.enabled === false ? translate('disabled') : summary.low ? translate('low') : translate('enabled')) : '',
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      balance: translate('balance'),
      commissionRate: translate('commissionRate'),
      status: translate('status'),
      lowThreshold: translate('lowThreshold'),
      ledger: translate('ledger'),
      empty: translate('empty'),
      error: translate('error'),
      loading: translate('loading'),
      noOwner: translateOwner('noOwner'),
      noOwnerAction: translateOwner('noOwnerAction'),
    },
  };
};
