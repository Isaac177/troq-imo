import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatCdf } from '@mungini/utils';
import type { TableColumn } from '@mungini/ui-web';
import { loadReport, loadReportHosts } from '@/services/reports/reports.api';
import type { ReportHostRow, ReportRange, ReportSummary } from '@/types/reports/reports';

const hostPageSize = 20;

const initialRange = (): ReportRange => {
  const query = new URLSearchParams(window.location.search);
  return { start: query.get('from'), end: query.get('to') };
};

const initialHostPage = (): number => {
  const value = Number(new URLSearchParams(window.location.search).get('hostPage') ?? '1');
  return Number.isFinite(value) && value >= 1 ? Math.floor(value) : 1;
};

export const useReports = () => {
  const { t, i18n } = useTranslation('adminReports');
  const { client, city } = useSession();
  const [range, setRangeState] = useState<ReportRange>(initialRange);
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [hostPage, setHostPage] = useState(initialHostPage);
  const [hostRows, setHostRows] = useState<ReportHostRow[]>([]);
  const [hostTotal, setHostTotal] = useState(0);
  const [hostsLoading, setHostsLoading] = useState(false);
  const [hostsError, setHostsError] = useState(false);

  const setRange = (next: ReportRange) => {
    setRangeState(next);
    setHostPage(1);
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
    if (hostPage > 1) url.searchParams.set('hostPage', String(hostPage)); else url.searchParams.delete('hostPage');
    window.history.replaceState(window.history.state, '', url);
  }, [hostPage]);

  useEffect(() => {
    let active = true;
    setHostsLoading(true);
    setHostsError(false);
    void loadReportHosts(client, range, hostPage, hostPageSize).then((data) => {
      if (!active) return;
      setHostRows(data.items);
      setHostTotal(data.total);
    }).catch(() => {
      if (active) { setHostsError(true); setHostRows([]); setHostTotal(0); }
    }).finally(() => {
      if (active) setHostsLoading(false);
    });
    return () => { active = false; };
  }, [client, city, range.start, range.end, hostPage]);

  const labels = {
    title: t('title'), subtitle: t('subtitle'), dates: t('dates'), error: t('error'),
    revenue: t('revenue'), reservations: t('reservations'), confirmed: t('confirmed'),
    checkedIn: t('checkedIn'), checkedOut: t('checkedOut'), cancelled: t('cancelled'),
    noShow: t('noShow'), reviews: t('reviews'), rating: t('rating'), unavailable: t('unavailable'),
    hostsTitle: t('hostsTitle'), hostsSubtitle: t('hostsSubtitle'), host: t('host'),
    bookings: t('bookings'), cancellations: t('cancellations'), grossRevenue: t('grossRevenue'),
    commissionTaken: t('commissionTaken'), nightsSold: t('nightsSold'),
    pendingRequests: t('pendingRequests'), openCases: t('openCases'),
    hostsEmpty: t('hostsEmpty'), hostsError: t('hostsError'),
  };

  const hostColumns: TableColumn<ReportHostRow>[] = [
    {
      key: 'host',
      header: labels.host,
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-foreground">{row.hostName}</p>
          <p className="truncate text-label text-muted-foreground">{row.city}</p>
        </div>
      ),
    },
    { key: 'bookings', header: labels.bookings, align: 'right', cell: (row) => <span className="tabular-nums">{row.bookings}</span> },
    { key: 'cancellations', header: labels.cancellations, align: 'right', hideBelow: 'sm', cell: (row) => <span className="tabular-nums">{row.cancellations}</span> },
    { key: 'revenue', header: labels.grossRevenue, align: 'right', cell: (row) => <span className="tabular-nums">{formatCdf(row.revenue, i18n.language, 0)}</span> },
    { key: 'commission', header: labels.commissionTaken, align: 'right', cell: (row) => <span className="tabular-nums">{formatCdf(row.commissionTaken, i18n.language, 0)}</span> },
    { key: 'nightsSold', header: labels.nightsSold, align: 'right', hideBelow: 'sm', cell: (row) => <span className="tabular-nums">{row.nightsSold}</span> },
    { key: 'pendingRequests', header: labels.pendingRequests, align: 'right', hideBelow: 'sm', cell: (row) => <span className="tabular-nums">{row.pendingRequests}</span> },
    { key: 'openCases', header: labels.openCases, align: 'right', hideBelow: 'sm', cell: (row) => <span className="tabular-nums">{row.openCases}</span> },
  ];

  return {
    range, setRange, loading, error, summary, labels,
    hostColumns, hostRows, hostPage, setHostPage, hostPageSize, hostTotal, hostsLoading, hostsError,
    revenue: formatCdf(summary?.grossRevenue, i18n.language, 0),
    rating: summary?.averageRating == null ? t('unavailable') : new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 1 }).format(summary.averageRating),
  };
};
