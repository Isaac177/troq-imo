import { useEffect, useState } from 'react';
import { LayoutAnimation } from 'react-native';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatCdf, formatIsoDay, formatNumber } from '@mungini/utils';
import { useCities } from '@/hooks/cities/useCities';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import { listTrips } from '@/services/trips/trips.api';
import { statusTone, type StatusTone } from '@/theme/colors';
import type { Trip, TripCounts, TripPage, TripRowModel, TripTab } from '@/types/trips/trips';

const tripTabs: TripTab[] = ['all', 'pending', 'upcoming', 'active', 'past', 'cancelled'];

const stateKeys = {
  REQUESTED: 'requested',
  PENDING_PAYMENT: 'pendingPayment',
  CONFIRMED: 'confirmed',
  CHECKED_IN: 'checkedIn',
  CHECKED_OUT: 'checkedOut',
  NO_SHOW: 'noShow',
  COMPLETED: 'completed',
  CANCELLED: 'cancelledState',
  EXPIRED: 'expired',
  DECLINED: 'declined',
  HELD: 'held',
} as const;

type StateKey = keyof typeof stateKeys;

const stateTones: Record<StateKey, StatusTone> = {
  REQUESTED: 'warning',
  PENDING_PAYMENT: 'warning',
  HELD: 'neutral',
  CONFIRMED: 'success',
  CHECKED_IN: 'success',
  CHECKED_OUT: 'neutral',
  COMPLETED: 'neutral',
  NO_SHOW: 'danger',
  CANCELLED: 'danger',
  DECLINED: 'danger',
  EXPIRED: 'danger',
};

const isTripTab = (value: string): value is TripTab => tripTabs.some((tab) => tab === value);

export const useTripsScreen = () => {
  const { client, status, city, setCity } = useSession();
  const { t, i18n } = useTranslation('trips');
  const { t: tMobile } = useTranslation('mobile');
  const colors = useThemeColors();
  const { cities, failed: citiesFailed, reload: reloadCities } = useCities(client);
  const [tab, setTab] = useState<TripTab>('all');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<TripPage | null>(null);
  const [counts, setCounts] = useState<TripCounts | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (status !== 'authenticated') return;
    let active = true;
    setLoading(true);
    setFailed(false);
    setData(null);
    void listTrips(client, page, tab)
      .then((result) => {
        if (!active) return;
        setData(result);
        setCounts(result.counts);
        setFailed(false);
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [client, status, city, page, tab, refreshKey]);

  const language = i18n.language;
  const french = language.startsWith('fr');

  const name = (item: Trip) => (french ? item.propertyNameFr : item.propertyNameEn) || item.propertyNameEn || item.propertyNameFr;
  const unit = (item: Trip) => (french ? item.unitNameFr : item.unitNameEn) || item.unitNameEn || item.unitNameFr;
  const stateLabel = (state: string) => {
    const key = stateKeys[state as StateKey];
    return key ? t(key) : t('unknown');
  };
  const stateToneFor = (state: string): StatusTone => stateTones[state as StateKey] ?? 'neutral';
  const coverLabel = (item: Trip) =>
    (french ? item.cover?.altFr : item.cover?.altEn) || item.cover?.altEn || item.cover?.altFr || name(item);

  const rows: TripRowModel[] = (data?.items ?? []).map((item, index) => ({
    id: item.id,
    last: index === (data?.items.length ?? 0) - 1,
    number: formatNumber(data ? (data.page - 1) * data.pageSize + index + 1 : index + 1, language),
    name: name(item),
    unit: unit(item),
    status: stateLabel(item.state),
    statusColor: statusTone(colors, stateToneFor(item.state)),
    recordNumber: item.recordNumber,
    stay: `${t('nights')}: ${formatNumber(item.nights.length, language)} · ${t('guests')}: ${formatNumber(item.adultCount, language)} + ${formatNumber(item.childCount, language)}`,
    dates: `${t('checkIn')}: ${formatIsoDay(item.checkIn)} · ${t('checkOut')}: ${formatIsoDay(item.checkOut)}`,
    total: `${t('total')}: ${formatCdf(item.total, language)}`,
    coverUrl: item.cover?.url || item.unitTypeCoverUrl || null,
    coverLabel: coverLabel(item),
  }));

  const changeTab = (value: string) => {
    if (!isTripTab(value)) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setTab(value);
    setPage(1);
  };

  const changeCity = (value: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setPage(1);
    void setCity(value);
  };

  const retry = () => {
    setRefreshKey((value) => value + 1);
    if (citiesFailed) reloadCities();
  };

  return {
    status,
    city,
    cityOptions: cities.map((item) => ({ value: item.code, label: item.name })),
    changeCity,
    citiesFailed,
    retryCities: reloadCities,
    tabOptions: tripTabs.map((value) => ({
      value,
      label: counts ? `${t(value)} (${counts[value]})` : t(value),
    })),
    tab,
    changeTab,
    rows,
    loading,
    failed,
    retry,
    countLabel: data ? `${t('tripCount')}: ${formatNumber(data.total, language)}` : null,
    showPagination: Boolean(data && data.total > data.pageSize),
    pagination: {
      page,
      pageCount: Math.max(1, Math.ceil((data?.total ?? 0) / (data?.pageSize || 1))),
      disabled: loading,
      onPageChange: setPage,
      pageLabel: t('page'),
      previousLabel: t('previous'),
      nextLabel: t('next'),
      canPrevious: page > 1 && !loading,
      canNext: Boolean(data && page * data.pageSize < data.total) && !loading,
      onPrevious: () => setPage((value) => Math.max(1, value - 1)),
      onNext: () => setPage((value) => value + 1),
    },
    labels: {
      title: t('title'),
      tripCount: t('tripCount'),
      city: t('city'),
      filter: t('filter'),
      loading: t('loading'),
      empty: t('empty'),
      error: t('error'),
      retry: t('retry'),
      signedOut: t('signInPrompt'),
      citiesError: tMobile('citiesError'),
    },
  };
};
