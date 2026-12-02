import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { StatusDot, type TableColumn } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import { listPosts } from '@/services/posts/posts.api';
import type { Post } from '@/types/posts/posts';

const PAGE_SIZE = 5;
const TONES = { LIVE: 'success', PENDING: 'warning', PAUSED: 'muted', DRAFT: 'muted', EXPIRED: 'muted', REMOVED: 'muted', REJECTED: 'danger', CHANGES_REQUESTED: 'warning' } as const;

export const usePropertyPosts = (ownerId: string | undefined, propertyId: string) => {
  const labels = usePostLabels();
  const t = labels.translate;
  const navigate = useNavigate();
  const { client } = useSession();
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Post[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPage(1);
  }, [propertyId]);

  useEffect(() => {
    if (!ownerId || !propertyId) return;
    let active = true;
    setLoading(true);
    setError(null);
    void listPosts(client, ownerId, { page, pageSize: PAGE_SIZE, status: '', listingType: '', q: '', propertyId }).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error || !result.data) {
        setError(labels.error(result.error));
        return;
      }
      setItems(result.data.items);
      setTotal(result.data.total);
    }).catch(() => {
      if (!active) return;
      setLoading(false);
      setError(labels.error(null));
    });
    return () => {
      active = false;
    };
  }, [client, ownerId, propertyId, page]);

  const columns: TableColumn<Post>[] = [
    {
      key: 'title',
      header: t('postTitle'),
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-foreground">{labels.title(row) || labels.propertyName(row)}</p>
          <p className="truncate text-label text-muted-foreground">{labels.kind(row.listingType)}</p>
          {row.pendingRevisionId ? <p className="truncate text-label text-tone-attention">{t('pendingRevision')}</p> : null}
          {row.conflictingOfferId ? (
            <p className="truncate text-label text-tone-problem">
              <Link className="underline" to={`/posts/${encodeURIComponent(row.conflictingOfferId)}`} onClick={(event) => event.stopPropagation()}>
                {t('kindBlocked').replace('{{kind}}', labels.kind(row.conflictingOfferKind ?? '')).replace('{{status}}', labels.status(row.conflictingOfferStatus ?? '')).replace('{{requested}}', labels.kind(row.listingType))}
              </Link>
            </p>
          ) : null}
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
  ];

  return {
    items, total, page, setPage, pageSize: PAGE_SIZE, loading, error, columns,
    openPost: (post: Post) => navigate(`/posts/${encodeURIComponent(post.id)}`),
    createPost: () => navigate(`/properties/${encodeURIComponent(propertyId)}/posts/new`),
    labels: { title: t('propertyPostsTitle'), empty: t('propertyPostsEmpty'), create: t('newPostForProperty'), open: t('openPost') },
  };
};
