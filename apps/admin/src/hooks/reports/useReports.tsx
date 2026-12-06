import { cn, Num } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatCdf, createNumberFormat } from '@mungini/utils';
import type { TableColumn } from '@mungini/ui-web';
import { loadReport, loadReportOwners } from '@/services/reports/reports.api';
import type { ReportOwnerRow, ReportRange, ReportSummary } from '@/types/reports/reports';
import NameCell from '@/components/table/NameCell';

const ownerPageSize = 20;

const initialRange = (): ReportRange => {
  const query = new URLSearchParams(window.location.search);
  return { start: query.get('from'), end: query.get('to') };
};

const initialOwnerPage = (): number => {
  const value = Number(new URLSearchParams(window.location.search).get('ownerPage') ?? '1');
  return Number.isFinite(value) && value >= 1 ? Math.floor(value) : 1;
};

export const useReports = () => {
  const { t, i18n } = useTranslation('adminReports');
  const { client, city } = useSession();
  const [range, setRangeState] = useState<ReportRange>(initialRange);
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [ownerPage, setOwnerPage] = useState(initialOwnerPage);
  const [ownerRows, setOwnerRows] = useState<ReportOwnerRow[]>([]);
  const [ownerTotal, setOwnerTotal] = useState(0);
  const [ownersLoading, setOwnersLoading] = useState(false);
  const [ownersError, setOwnersError] = useState(false);

  const setRange = (next: ReportRange) => {
    setRangeState(next);
    setOwnerPage(1);
  };

  useEffect(() => {
    const url = new URL(window.location.href);
    for (const [key, value] of [['from', range.start], ['to', range.end]] as const) {
      if (value) url.searchParams.set(key, value); else url.searchParams.delete(key);
    }
    window.history.replaceState(window.history.state, '', url);
    let active = true;
    setLoading(true);
    setError(false);
    setSummary(null);
    void loadReport(client, range).then((data) => {
      if (active) setSummary(data);
    }).catch(() => {
      if (active) setError(true);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [client, city, range.start, range.end]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (ownerPage > 1) url.searchParams.set('ownerPage', String(ownerPage)); else url.searchParams.delete('ownerPage');
    window.history.replaceState(window.history.state, '', url);
  }, [ownerPage]);

  useEffect(() => {
    let active = true;
    setOwnersLoading(true);
    setOwnersError(false);
    void loadReportOwners(client, range, ownerPage, ownerPageSize).then((data) => {
      if (!active) return;
      setOwnerRows(data.items);
      setOwnerTotal(data.total);
    }).catch(() => {
      if (active) { setOwnersError(true); setOwnerRows([]); setOwnerTotal(0); }
    }).finally(() => {
      if (active) setOwnersLoading(false);
    });
    return () => { active = false; };
  }, [client, city, range.start, range.end, ownerPage]);

  const labels = {
    title: t('title'), subtitle: t('subtitle'), dates: t('dates'), error: t('error'),
    revenue: t('revenue'), reservations: t('reservations'), confirmed: t('confirmed'),
    checkedIn: t('checkedIn'), checkedOut: t('checkedOut'), cancelled: t('cancelled'),
    noShow: t('noShow'), reviews: t('reviews'), rating: t('rating'), unavailable: t('unavailable'),
    ownersTitle: t('ownersTitle'), ownersSubtitle: t('ownersSubtitle'), owner: t('owner'),
    bookings: t('bookings'), cancellations: t('cancellations'), grossRevenue: t('grossRevenue'),
    commissionTaken: t('commissionTaken'), nightsSold: t('nightsSold'),
    pendingRequests: t('pendingRequests'), openCases: t('openCases'),
    ownersEmpty: t('ownersEmpty'), ownersError: t('ownersError'),
  };

  const ownerColumns: TableColumn<ReportOwnerRow>[] = [
    {
      key: 'owner',
      header: labels.owner,
      cell: (row) => (
        <div className="min-w-0">
          <NameCell name={row.ownerName} ownerId={row.ownerId} className={textTones.people} />
          <p className="truncate text-label text-muted-foreground">{row.city}</p>
        </div>
      ),
    },
    { key: 'bookings', header: labels.bookings, align: 'right', cell: (row) => <span className="tabular-nums"><Num value={row.bookings} /></span> },
    { key: 'cancellations', header: labels.cancellations, align: 'right', hideBelow: 'sm', cell: (row) => <span className="tabular-nums"><Num value={row.cancellations} /></span> },
    { key: 'revenue', header: labels.grossRevenue, align: 'right', cell: (row) => <span className="tabular-nums">{formatCdf(row.revenue, i18n.language, 0)}</span> },
    { key: 'commission', header: labels.commissionTaken, align: 'right', cell: (row) => <span className="tabular-nums">{formatCdf(row.commissionTaken, i18n.language, 0)}</span> },
    { key: 'nightsSold', header: labels.nightsSold, align: 'right', hideBelow: 'sm', cell: (row) => <span className="tabular-nums"><Num value={row.nightsSold} /></span> },
    { key: 'pendingRequests', header: labels.pendingRequests, align: 'right', hideBelow: 'sm', cell: (row) => <span className="tabular-nums"><Num value={row.pendingRequests} /></span> },
    { key: 'openCases', header: labels.openCases, align: 'right', hideBelow: 'sm', cell: (row) => <span className="tabular-nums"><Num value={row.openCases} /></span> },
  ];

  return {
    range, setRange, loading, error, summary, labels,
    ownerColumns, ownerRows, ownerPage, setOwnerPage, ownerPageSize, ownerTotal, ownersLoading, ownersError,
    revenue: formatCdf(summary?.grossRevenue, i18n.language, 0),
    rating: summary?.averageRating == null ? t('unavailable') : createNumberFormat(i18n.language, { maximumFractionDigits: 1 }).format(summary.averageRating),
  };
};
