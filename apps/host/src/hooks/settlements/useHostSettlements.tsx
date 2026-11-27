import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { StatusDot, type TableColumn } from '@mungini/ui-web';
import { formatCdf, formatDateTime, formatIsoDay } from '@mungini/utils';
import { useCityTimezone } from '@/hooks/cases/useCityTimezone';
import { listSettlements } from '@/services/settlements/settlements.api';
import { SETTLEMENT_STATES, SETTLEMENT_STATE_TONES, type Settlement, type SettlementState } from '@/types/settlements/settlements';

const PAGE_SIZE = 20;
const NAMESPACE = 'hostSettlements';
const KNOWN_ERRORS = ['FORBIDDEN', 'HOST_REQUIRED', 'HOST_NOT_FOUND'];

export const useHostSettlements = () => {
  const { t, i18n } = useTranslation();
  const translateRaw = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const translate = useCallback((key: string, options?: Record<string, unknown>) => translateRaw(key, { ...options, ns: NAMESPACE }), [translateRaw]);
  const { session, client, can } = useSession();
  const hosts = (session?.hosts ?? []).filter((host) => can('billing.read', host.hostId));
  const [params, setParams] = useSearchParams();
  const requestedHost = params.get('host') ?? '';
  const hostId = hosts.some((host) => host.hostId === requestedHost) ? requestedHost : hosts[0]?.hostId ?? '';
  const pageValue = Number(params.get('page') ?? '1');
  const page = Number.isSafeInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  const selected = params.get('settlement') ?? '';
  const timezone = useCityTimezone();
  const [rows, setRows] = useState<Settlement[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [forbidden, setForbidden] = useState(false);

  const update = useCallback((values: Record<string, string>) => {
    const next = new URLSearchParams(params);
    Object.entries(values).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next, { replace: true });
  }, [params, setParams]);

  useEffect(() => {
    setError('');
    setForbidden(false);
    if (!hostId) {
      setRows([]);
      setTotal(0);
      return;
    }
    let active = true;
    setLoading(true);
    void listSettlements(client, hostId, page, PAGE_SIZE).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error || !result.data) {
        setRows([]);
        setTotal(0);
        if (result.error === 'FORBIDDEN') {
          setForbidden(true);
          return;
        }
        setError(KNOWN_ERRORS.includes(result.error ?? '') ? translate(`errors.${result.error}`) : translate('error'));
        return;
      }
      setRows(result.data.items);
      setTotal(result.data.total);
    }).catch(() => {
      if (!active) return;
      setLoading(false);
      setError(translate('error'));
    });
    return () => {
      active = false;
    };
  }, [client, hostId, page, translate]);

  const stateLabel = (value: string) => (SETTLEMENT_STATES.includes(value as SettlementState) ? translate(`states.${value}`) : value);
  const periodText = (row: Settlement) => `${formatIsoDay(row.periodFrom)} – ${formatIsoDay(row.periodTo)}`;

  const columns: TableColumn<Settlement>[] = [
    {
      key: 'reference',
      header: translate('colReference'),
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-foreground">{row.reference}</p>
          <p className="text-label whitespace-nowrap tabular-nums text-muted-foreground sm:hidden">{periodText(row)}</p>
        </div>
      ),
    },
    {
      key: 'period',
      header: translate('colPeriod'),
      hideBelow: 'sm',
      cell: (row) => <span className="whitespace-nowrap tabular-nums">{periodText(row)}</span>,
    },
    {
      key: 'reservations',
      header: translate('colReservations'),
      align: 'right',
      hideBelow: 'sm',
      cell: (row) => <span className="tabular-nums">{row.reservationCount}</span>,
    },
    {
      key: 'commission',
      header: translate('colCommission'),
      align: 'right',
      cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatCdf(row.commissionTotal, i18n.language)}</span>,
    },
    {
      key: 'state',
      header: translate('colState'),
      cell: (row) => <StatusDot tone={SETTLEMENT_STATE_TONES[row.state] ?? 'neutral'} label={stateLabel(row.state)} />,
    },
    {
      key: 'payment',
      header: translate('colPayment'),
      hideBelow: 'sm',
      cell: (row) => (row.paymentRef ? <span className="truncate">{row.paymentRef}</span> : null),
    },
    {
      key: 'updated',
      header: translate('colUpdated'),
      hideBelow: 'sm',
      cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatDateTime(row.updatedAt, timezone)}</span>,
    },
  ];

  return {
    hosts: hosts.map((host) => ({ value: host.hostId, label: host.displayName })),
    hasHost: hosts.length > 0,
    hostId,
    setHostId: (id: string) => update({ host: id, page: '', settlement: '' }),
    rows,
    total,
    page,
    pageSize: PAGE_SIZE,
    setPage: (value: number) => update({ page: value > 1 ? String(value) : '', settlement: '' }),
    loading,
    error,
    forbidden,
    columns,
    selected: selected || null,
    openSettlement: (id: string) => update({ settlement: id }),
    closeSettlement: () => update({ settlement: '' }),
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      host: translate('host'),
      empty: translate('empty'),
      error: translate('error'),
      forbidden: translate('forbidden'),
      noHost: translate('noHost'),
      noHostAction: translate('noHostAction'),
    },
  };
};

export type HostSettlementsView = ReturnType<typeof useHostSettlements>;
