import { useCallback, useEffect, useState } from 'react';
import { StatusDot, Thumbnail, useDebouncedValue, type TableColumn } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { formatCdf, formatDateTime } from '@mungini/utils';
import { getPostsSummary, listCities, listPosts } from '@/services/posts/posts.api';
import type { PostItem, PostSummary } from '@/types/posts/posts';
import { usePostLabels } from '@/hooks/posts/usePostLabels';

const PAGE_SIZE = 10;
const STATUSES = ['PENDING', 'LIVE', 'PAUSED', 'CHANGES_REQUESTED', 'REJECTED', 'EXPIRED', 'DRAFT', 'REMOVED'];
const KINDS = ['sale', 'rent_long', 'rent_nightly'];
const TONES = { LIVE: 'success', PENDING: 'warning', PAUSED: 'muted', DRAFT: 'muted', EXPIRED: 'muted', REMOVED: 'muted', REJECTED: 'danger', CHANGES_REQUESTED: 'warning' } as const;

export const postTone = (status: string) => TONES[status as keyof typeof TONES] ?? 'muted';

export const usePostQueue = () => {
  const labels = usePostLabels();
  const { client, city } = useSession();
  const [status, setStatus] = useState('PENDING');
  const [offerKind, setOfferKind] = useState('all');
  const [search, setSearch] = useState('');
  const q = useDebouncedValue(search, 250);
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<PostItem[]>([]);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState<PostSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [timezone, setTimezone] = useState('UTC');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    setPage(1);
  }, [status, offerKind, q, city]);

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
    void Promise.all([
      listPosts(client, { status: status === 'all' ? '' : status, offerKind: offerKind === 'all' ? '' : offerKind, q, page, pageSize: PAGE_SIZE }),
      getPostsSummary(client),
    ]).then(([list, counts]) => {
      if (!active) return;
      setLoading(false);
      if (list.error || !list.data) {
        setError(labels.error(list.error));
        setRows([]);
        setTotal(0);
        return;
      }
      setRows(list.data.items);
      setTotal(list.data.total);
      setSummary(counts.data);
    });
    return () => {
      active = false;
    };
  }, [client, city, status, offerKind, q, page, reload]);

  const onChanged = useCallback(() => {
    setNotice(labels.t('decided'));
    setReload((value) => value + 1);
  }, [labels]);

  const count = (code: string) => summary?.byStatus.find((item) => item.status === code)?.total ?? 0;

  const columns: TableColumn<PostItem>[] = [
    {
      key: 'photo',
      header: labels.t('photos'),
      headerHidden: true,
      hideBelow: 'sm',
      width: 72,
      cell: (row) => <Thumbnail src={row.coverPhotoUrl} alt={labels.title(row) || labels.propertyName(row)} />,
    },
    {
      key: 'title',
      header: labels.t('postTitle'),
      className: 'max-w-0',
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-foreground">{labels.title(row) || labels.propertyName(row)}</p>
          <p className="truncate text-label text-muted-foreground">{row.ownerName} - {labels.kind(row.offerKind)}</p>
          <p className="text-label tabular-nums sm:hidden">{formatCdf(row.price, labels.language, 0)}{row.pricePeriod === 'MONTH' ? ` ${labels.t('perMonth')}` : ''}</p>
          <div className="text-label sm:hidden"><StatusDot tone={postTone(row.status)} label={labels.status(row.status)} /></div>
        </div>
      ),
    },
    { key: 'price', header: labels.t('price'), hideBelow: 'sm', align: 'right', cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatCdf(row.price, labels.language, 0)}{row.pricePeriod === 'MONTH' ? ` ${labels.t('perMonth')}` : ''}</span> },
    { key: 'status', header: labels.t('status'), hideBelow: 'sm', cell: (row) => <StatusDot tone={postTone(row.status)} label={labels.status(row.status)} /> },
    { key: 'reports', header: labels.t('reports'), hideBelow: 'md', align: 'right', cell: (row) => <span className="tabular-nums">{row.openReports}</span> },
    { key: 'updated', header: labels.t('updated'), hideBelow: 'md', cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatDateTime(row.updatedAt, timezone)}</span> },
  ];

  return {
    labels,
    status,
    setStatus,
    offerKind,
    setOfferKind,
    search,
    setSearch,
    statusOptions: [{ value: 'all', label: labels.t('allStatuses') }, ...STATUSES.map((value) => ({ value, label: labels.status(value) }))],
    kindOptions: [{ value: 'all', label: labels.t('allKinds') }, ...KINDS.map((value) => ({ value, label: labels.kind(value) }))],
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
    setSelected,
    onChanged,
    pending: String(count('PENDING')),
    live: String(count('LIVE')),
    openReports: String(summary?.reportsOpen ?? 0),
  };
};
