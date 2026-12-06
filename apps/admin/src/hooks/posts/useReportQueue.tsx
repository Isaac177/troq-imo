import { useCallback, useEffect, useState } from 'react';
import { StatusDot, Thumbnail, type TableColumn } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { formatDateTime } from '@mungini/utils';
import { decideReport, listCities, listReports } from '@/services/posts/posts.api';
import type { ReportItem } from '@/types/posts/posts';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import NameCell from '@/components/table/NameCell';

const PAGE_SIZE = 10;
const STATUSES = ['OPEN', 'REVIEWED', 'DISMISSED'];
const REASONS = ['SPAM', 'FRAUD', 'WRONG_CATEGORY', 'SOLD', 'OFFENSIVE', 'OTHER'];
const OUTCOMES = ['REVIEWED', 'DISMISSED'];
const TONES = { OPEN: 'warning', REVIEWED: 'success', DISMISSED: 'muted' } as const;

export type ReportQueueView = ReturnType<typeof useReportQueue>;

export const useReportQueue = () => {
  const labels = usePostLabels();
  const { client, city } = useSession();
  const [status, setStatus] = useState('OPEN');
  const [reasonCode, setReasonCode] = useState('all');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<ReportItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [selected, setSelected] = useState<ReportItem | null>(null);
  const [outcome, setOutcome] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [timezone, setTimezone] = useState('UTC');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    setPage(1);
  }, [status, reasonCode, city]);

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
    let active = true;
    setLoading(true);
    setError(null);
    void listReports(client, status === 'all' ? '' : status, reasonCode === 'all' ? '' : reasonCode, page, PAGE_SIZE).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error || !result.data) {
        setError(labels.error(result.error));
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
  }, [client, city, status, reasonCode, page, reload]);

  const open = useCallback((report: ReportItem) => {
    setSelected(report);
    setOutcome('');
    setNote('');
    setFormError(null);
  }, []);

  const submit = async () => {
    if (!selected || !outcome) return;
    setBusy(true);
    setFormError(null);
    const result = await decideReport(client, selected.id, { status: outcome, note: note.trim() || null });
    setBusy(false);
    if (result.error) {
      setFormError(labels.error(result.error));
      return;
    }
    setSelected(null);
    setNotice(labels.t('reportSaved'));
    setReload((value) => value + 1);
  };

  const columns: TableColumn<ReportItem>[] = [
    {
      key: 'photo',
      header: labels.t('photos'),
      headerHidden: true,
      hideBelow: 'sm',
      width: 72,
      cell: (row) => <Thumbnail src={row.offerCoverUrl} alt={labels.title({ titleEn: row.offerTitleEn, titleFr: row.offerTitleFr })} />,
    },
    {
      key: 'post',
      header: labels.t('postTitle'),
      className: 'max-w-0',
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-foreground">{labels.title({ titleEn: row.offerTitleEn, titleFr: row.offerTitleFr })}</p>
          <NameCell name={row.ownerName} ownerId={row.ownerId} className="text-label font-normal text-muted-foreground" />
          <div className="text-label sm:hidden"><StatusDot tone={TONES[row.status as keyof typeof TONES] ?? 'muted'} label={labels.reportStatus(row.status)} /></div>
        </div>
      ),
    },
    { key: 'reason', header: labels.t('reportReason'), hideBelow: 'sm', cell: (row) => labels.reportReason(row.reasonCode) },
    { key: 'status', header: labels.t('status'), hideBelow: 'sm', cell: (row) => <StatusDot tone={TONES[row.status as keyof typeof TONES] ?? 'muted'} label={labels.reportStatus(row.status)} /> },
    { key: 'date', header: labels.t('reportedAt'), hideBelow: 'md', cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatDateTime(row.createdAt, timezone)}</span> },
  ];

  return {
    reload: () => setReload((value) => value + 1),
    errorText: labels.error,
    labels,
    status,
    setStatus,
    reasonCode,
    setReasonCode,
    statusOptions: [{ value: 'all', label: labels.t('allStatuses') }, ...STATUSES.map((value) => ({ value, label: labels.reportStatus(value) }))],
    reasonOptions: [{ value: 'all', label: labels.t('allReasons') }, ...REASONS.map((value) => ({ value, label: labels.reportReason(value) }))],
    outcomeOptions: OUTCOMES.map((value) => ({ value, label: labels.t(`reportOutcomes.${value}`) })),
    rows,
    total,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    loading,
    error,
    notice,
    columns,
    selected,
    open,
    close: () => setSelected(null),
    canDecide: selected?.status === 'OPEN',
    outcome,
    setOutcome,
    note,
    setNote,
    busy,
    formError,
    submit,
    reportedAt: selected ? formatDateTime(selected.createdAt, timezone) : '',
  };
};
