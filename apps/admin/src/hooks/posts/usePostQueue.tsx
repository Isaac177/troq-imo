import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RecordNumber, StatusDot, Thumbnail, useDebouncedValue, type TableColumn, Num } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { formatDateTime } from '@mungini/utils';
import { getPostsSummary, listPosts } from '@/services/posts/posts.api';
import NameCell from '@/components/table/NameCell';
import { cell, clip } from '@/utils/table/compact';
import type { PostItem, PostSummary } from '@/types/posts/posts';
import { useCityTimezone } from '@/hooks/posts/useCityTimezone';
import { usePostLabels } from '@/hooks/posts/usePostLabels';

const PAGE_SIZE = 10;
const STATUSES = ['PENDING', 'LIVE', 'PAUSED', 'CHANGES_REQUESTED', 'REJECTED', 'EXPIRED', 'DRAFT', 'REMOVED'];
const LISTING_TYPES = ['SELL', 'RENT_LONG', 'RENT_SHORT', 'HIRE', 'OFFER_SERVICE', 'WANTED', 'EXCHANGE', 'GIVE_AWAY', 'VACANCY', 'RESUME'];
const TONES = { LIVE: 'success', PENDING: 'warning', PAUSED: 'muted', DRAFT: 'muted', EXPIRED: 'muted', REMOVED: 'muted', REJECTED: 'danger', CHANGES_REQUESTED: 'warning' } as const;

export const postTone = (status: string) => TONES[status as keyof typeof TONES] ?? 'muted';

export const usePostQueue = () => {
  const labels = usePostLabels();
  const navigate = useNavigate();
  const { client, city } = useSession();
  const [status, setStatus] = useState('PENDING');
  const [listingType, setListingType] = useState('all');
  const [search, setSearch] = useState('');
  const q = useDebouncedValue(search, 250);
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<PostItem[]>([]);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState<PostSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const timezone = useCityTimezone();

  useEffect(() => {
    setPage(1);
  }, [status, listingType, q, city]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void Promise.all([
      listPosts(client, { status: status === 'all' ? '' : status, listingType: listingType === 'all' ? '' : listingType, q, page, pageSize: PAGE_SIZE }),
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
  }, [client, city, status, listingType, q, page, reloadKey]);

  const count = (code: string) => summary?.byStatus.find((item) => item.status === code)?.total ?? 0;

  const columns: TableColumn<PostItem>[] = [
    { key: 'photo', header: labels.t('photos'), headerHidden: true, hideBelow: 'sm', width: 72, className: 'py-1', cell: (row) => <Thumbnail src={row.coverPhotoUrl} alt={labels.title(row)} /> },
    { key: 'record', header: labels.t('recordNumber'), className: cell, cell: (row) => <RecordNumber value={row.recordNumber} /> },
    { key: 'title', header: labels.t('postTitle'), className: clip('max-w-[240px]'), cell: (row) => <span className="font-medium text-foreground">{labels.title(row)}</span> },
    { key: 'owner', header: labels.t('owner'), hideBelow: 'sm', className: clip('max-w-[160px]'), cell: (row) => <NameCell name={row.ownerName} src={row.ownerLogoUrl} className="font-normal" /> },
    { key: 'kind', header: labels.t('kind'), hideBelow: 'md', className: cell, cell: (row) => <span className="text-muted-foreground">{labels.kind(row.listingType)}</span> },
    { key: 'price', header: labels.t('price'), align: 'right', className: cell, cell: (row) => <span className="tabular-nums">{labels.price(row.price)}</span> },
    { key: 'status', header: labels.t('status'), className: cell, cell: (row) => (
      <span className="inline-flex items-center gap-2"><StatusDot tone={postTone(row.status)} label={labels.status(row.status)} />{row.pendingRevisionId ? <span className="text-label text-tone-attention">{labels.t('revisionOfLive')}</span> : null}</span>
    ) },
    { key: 'reports', header: labels.t('reports'), hideBelow: 'md', align: 'right', className: cell, cell: (row) => <span className="tabular-nums"><Num value={row.openReports} /></span> },
    { key: 'updated', header: labels.t('updated'), hideBelow: 'lg', className: cell, cell: (row) => <span className="tabular-nums">{formatDateTime(row.updatedAt, timezone)}</span> },
  ];

  return {
    labels,
    status,
    setStatus,
    listingType,
    setListingType,
    search,
    setSearch,
    statusOptions: [{ value: 'all', label: labels.t('allStatuses') }, ...STATUSES.map((value) => ({ value, label: labels.status(value) }))],
    kindOptions: [{ value: 'all', label: labels.t('allKinds') }, ...LISTING_TYPES.map((value) => ({ value, label: labels.kind(value) }))],
    rows,
    total,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    loading,
    error,
    columns,
    open: (row: PostItem) => navigate(`/posts/${encodeURIComponent(row.id)}`),
    reload: () => setReloadKey((value) => value + 1),
    query: { status: status === 'all' ? '' : status, listingType: listingType === 'all' ? '' : listingType, q },
    pending: count('PENDING'),
    live: count('LIVE'),
    openReports: summary?.reportsOpen ?? 0,
  };
};
