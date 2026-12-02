import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StatusDot, Thumbnail, useDebouncedValue, type TableColumn, Num, RecordNumber } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { formatDateTime } from '@mungini/utils';
import { listPosts } from '@/services/posts/posts.api';
import { listCities } from '@/services/credits/credits.api';
import type { Post } from '@/types/posts/posts';
import { usePostLabels } from '@/hooks/posts/usePostLabels';

const PAGE_SIZE = 10;
const STATUSES = ['DRAFT', 'PENDING', 'LIVE', 'PAUSED', 'EXPIRED', 'REJECTED', 'CHANGES_REQUESTED', 'REMOVED'];
const KINDS = ['SELL', 'RENT_LONG', 'RENT_SHORT', 'HIRE', 'OFFER_SERVICE', 'WANTED', 'EXCHANGE', 'GIVE_AWAY', 'VACANCY', 'RESUME'];
const TONES = { LIVE: 'success', PENDING: 'warning', PAUSED: 'muted', DRAFT: 'muted', EXPIRED: 'muted', REMOVED: 'muted', REJECTED: 'danger', CHANGES_REQUESTED: 'warning' } as const;

export type PostsView = ReturnType<typeof usePosts>;

export const usePosts = () => {
  const labels = usePostLabels();
  const t = labels.translate;
  const { session, client, city } = useSession();
  const owners = session?.owners ?? [];
  const [ownerId, setOwnerId] = useState(owners[0]?.ownerId ?? '');
  const [status, setStatus] = useState('all');
  const [listingType, setListingType] = useState('all');
  const [search, setSearch] = useState('');
  const q = useDebouncedValue(search, 250);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Post[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timezone, setTimezone] = useState('UTC');
  const navigate = useNavigate();

  useEffect(() => {
    if (!owners.some((owner) => owner.ownerId === ownerId)) setOwnerId(owners[0]?.ownerId ?? '');
  }, [owners, ownerId]);

  useEffect(() => {
    setPage(1);
  }, [ownerId, status, listingType, q]);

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
    void listPosts(client, ownerId, { page, pageSize: PAGE_SIZE, status: status === 'all' ? '' : status, listingType: listingType === 'all' ? '' : listingType, q }).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error || !result.data) {
        setError(labels.error(result.error));
        return;
      }
      setItems(result.data.items);
      setTotal(result.data.total);
    });
    return () => {
      active = false;
    };
  }, [client, ownerId, page, status, listingType, q]);

  const columns: TableColumn<Post>[] = [
    {
      key: 'photo',
      header: t('photos'),
      headerHidden: true,
      width: 72,
      cell: (row) => <Thumbnail src={row.coverPhotoUrl} alt={labels.title(row) || labels.propertyName(row)} />,
    },
    {
      key: 'title',
      header: t('postTitle'),
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-foreground">{labels.title(row) || labels.propertyName(row)}</p>
          <RecordNumber value={row.recordNumber} />
          <p className="truncate text-label text-muted-foreground">{labels.propertyName(row)} - {labels.kind(row.listingType)}</p>
          {row.pendingRevisionId ? <p className="truncate text-label text-tone-attention">{t('pendingRevision')}</p> : null}
          <p className="text-label text-muted-foreground sm:hidden"><StatusDot tone={TONES[row.status as keyof typeof TONES] ?? 'muted'} label={labels.status(row.status)} /></p>
        </div>
      ),
    },
    {
      key: 'price',
      header: t('price'),
      align: 'right',
      cell: (row) => <span className="whitespace-nowrap tabular-nums">{labels.price(row.price)}</span>,
    },
    { key: 'status', header: t('status'), hideBelow: 'sm', cell: (row) => <StatusDot tone={TONES[row.status as keyof typeof TONES] ?? 'muted'} label={labels.status(row.status)} /> },
    { key: 'contacts', header: t('contacts'), hideBelow: 'md', align: 'right', cell: (row) => <span className="tabular-nums"><Num value={row.contactCount} /></span> },
    { key: 'expires', header: t('expires'), hideBelow: 'md', cell: (row) => <span className="whitespace-nowrap tabular-nums">{row.expiresAt ? formatDateTime(row.expiresAt, timezone) : ''}</span> },
  ];

  return {
    labels,
    owners,
    hasOwner: owners.length > 0,
    ownerId,
    setOwnerId,
    status,
    setStatus,
    listingType,
    setListingType,
    search,
    setSearch,
    statusOptions: [{ value: 'all', label: t('allStatuses') }, ...STATUSES.map((value) => ({ value, label: labels.status(value) }))],
    kindOptions: [{ value: 'all', label: t('allKinds') }, ...KINDS.map((value) => ({ value, label: labels.kind(value) }))],
    items,
    total,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    loading,
    error,
    columns,
    openPost: (post: Post) => navigate(`/posts/${encodeURIComponent(post.id)}`),
    createPost: () => navigate('/posts/new'),
  };
};
