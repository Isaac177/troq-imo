import { cn, Num } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { statusToneFor } from '@mungini/theme/tones';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useDebouncedValue, type TableColumn, StatusDot } from '@mungini/ui-web';
import { formatCdf, formatIsoDay } from '@mungini/utils';
import { ownerApi } from '@/services/owner/owner.api';
import { listReservations } from '@/services/reservations/reservations.api';
import { useReservationCreditStrip } from '@/hooks/reservations/useReservationCreditStrip';
import { useReservationStatusCounts } from '@/hooks/reservations/useReservationStatusCounts';
import { useReservationSummaryCards } from '@/hooks/reservations/useReservationSummaryCards';
import type { OwnerReservation, PropertyOption } from '@/types/reservations/reservations';

const PAGE_SIZE = 10;

export const useOwnerReservations = () => {
  const { t, i18n } = useTranslation('ownerReservations');
  const { t: th } = useTranslation('owner');
  const translate = t as unknown as (key: string) => string;
  const translateOwner = th as unknown as (key: string) => string;
  const { session, client, can } = useSession();
  const owners = session?.owners ?? [];
  const [ownerId, setOwnerId] = useState(owners[0]?.ownerId ?? '');
  const [state, setState] = useState('all');
  const [propertyId, setPropertyId] = useState('all');
  const [search, setSearch] = useState('');
  const [range, setRange] = useState<{ start: string | null; end: string | null }>(() => {
    const params = new URLSearchParams(window.location.search);
    return { start: params.get('checkInFrom'), end: params.get('checkInTo') };
  });
  const term = useDebouncedValue(search, 250);
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<OwnerReservation[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [properties, setProperties] = useState<PropertyOption[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState(0);
  const locale = i18n.language.startsWith('fr') ? 'fr' : 'en';

  useEffect(() => {
    if (!owners.some((owner) => owner.ownerId === ownerId)) setOwnerId(owners[0]?.ownerId ?? '');
  }, [owners, ownerId]);

  useEffect(() => {
    setPage(1);
  }, [ownerId, state, propertyId, term, range.start, range.end]);

  useEffect(() => {
    const url = new URL(window.location.href);
    for (const [key, value] of [['checkInFrom', range.start], ['checkInTo', range.end]] as const) {
      if (value) url.searchParams.set(key, value); else url.searchParams.delete(key);
    }
    window.history.replaceState(window.history.state, '', url);
  }, [range.start, range.end]);

  useEffect(() => {
    setPropertyId('all');
    if (!ownerId) {
      setProperties([]);
      return;
    }
    let active = true;
    void ownerApi(client).properties(ownerId, 1, 100, '').then((result) => {
      if (!active || result.error) return;
      const french = i18n.language.startsWith('fr');
      setProperties((result.data?.items ?? []).map((property) => ({
        value: property.id,
        label: (french ? property.nameFr : property.nameEn) || property.nameEn || property.nameFr,
      })));
    });
    return () => {
      active = false;
    };
  }, [client, ownerId, i18n.language]);

  useEffect(() => {
    if (!ownerId) return;
    let active = true;
    setLoading(true);
    setError(null);
    void listReservations(client, { ownerId, propertyId: propertyId === 'all' ? '' : propertyId, state: state === 'all' ? '' : state, search: term, checkInFrom: range.start, checkInTo: range.end, page, pageSize: PAGE_SIZE, locale }).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error || !result.data) {
        setError(translate('error'));
        setRows([]);
        setTotal(0);
        return;
      }
      setRows(result.data.items);
      setTotal(result.data.total);
    });
    return () => {
      active = false;
    };
  }, [client, ownerId, propertyId, state, term, range.start, range.end, page, locale, refreshToken, translate]);

  const counts = useReservationStatusCounts({
    client,
    ownerId,
    propertyId: propertyId === 'all' ? '' : propertyId,
    search: term,
    checkInFrom: range.start,
    checkInTo: range.end,
    refreshToken,
    translate,
  });
  const summary = useReservationSummaryCards({
    client,
    ownerId,
    propertyId,
    enabled: Boolean(ownerId) && can('analytics.read', ownerId),
    refreshToken,
    language: i18n.language,
    translate,
  });
  const credit = useReservationCreditStrip({
    client,
    ownerId,
    enabled: Boolean(ownerId) && can('billing.read', ownerId),
    refreshToken,
    language: i18n.language,
    translate,
  });

  const propertyOptions = useMemo(
    () => [{ value: 'all', label: translate('allProperties') }, ...properties],
    [properties, translate],
  );

  const stateLabel = (value: string) => translate(`states.${value}`);
  const columns: TableColumn<OwnerReservation>[] = [
    {
      key: 'reservation',
      header: translate('colReservation'),
      cell: (row) => (
        <div className="min-w-0">
          <p className={cn(textTones.identity, 'truncate font-medium')}>{row.reference}</p>
          <p className="truncate text-label text-muted-foreground">{row.propertyName}</p>
          <p className="text-label text-muted-foreground sm:hidden">{stateLabel(row.state)}</p>
        </div>
      ),
    },
    {
      key: 'stay',
      header: translate('colStay'),
      hideBelow: 'sm',
      cell: (row) => (
        <div className="min-w-0">
          <p className="whitespace-nowrap tabular-nums text-foreground">{formatIsoDay(row.checkIn)} – {formatIsoDay(row.checkOut)}</p>
          <p className="text-label text-muted-foreground"><Num value={row.nights.length} /> {translate('nights').toLowerCase()}</p>
        </div>
      ),
    },
    {
      key: 'guest',
      header: translate('colGuest'),
      hideBelow: 'sm',
      cell: (row) => row.guest?.fullName ?? '',
    },
    {
      key: 'status',
      header: translate('colStatus'),
      hideBelow: 'sm',
      cell: (row) => <StatusDot tone={statusToneFor(row.state)} label={stateLabel(row.state)} />,
    },
    {
      key: 'total',
      header: translate('colTotal'),
      align: 'right',
      cell: (row) => <span className="tabular-nums">{formatCdf(row.total, i18n.language)}</span>,
    },
  ];

  return {
    owners,
    hasOwner: owners.length > 0,
    ownerId,
    setOwnerId,
    state,
    setState,
    propertyId,
    setPropertyId,
    search,
    setSearch,
    range,
    setRange,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    rows,
    total,
    loading,
    error,
    columns,
    tabItems: counts.tabItems,
    countsError: counts.error,
    summary,
    credit,
    propertyOptions,
    selected,
    setSelected,
    refresh: () => setRefreshToken((value) => value + 1),
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      search: translate('search'),
      statusFilter: translate('statusFilter'),
      propertyFilter: translate('propertyFilter'),
      checkInRange: translate('checkInRange'),
      empty: translate('empty'),
      noOwner: translateOwner('noOwner'),
      noOwnerAction: translateOwner('noOwnerAction'),
      loading: translate('loading'),
    },
  };
};
