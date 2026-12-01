import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '@mungini/session';
import { formatDateTime } from '@mungini/utils';
import { RecordNumber, StatusDot, type TableColumn } from '@mungini/ui-web';
import { postTone } from '@/hooks/posts/usePostQueue';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import { listPosts } from '@/services/posts/posts.api';
import type { PostItem } from '@/types/posts/posts';

const PAGE_SIZE = 5;

export const usePropertyPosts = (propertyId: string, timezone: string) => {
  const labels = usePostLabels();
  const navigate = useNavigate();
  const { client } = useSession();
  const [rows, setRows] = useState<PostItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void listPosts(client, { status: '', offerKind: '', q: '', page, pageSize: PAGE_SIZE, propertyId }).then((result) => {
      if (!active) return;
      setLoading(false);
      setRows(result.data?.items ?? []);
      setTotal(result.data?.total ?? 0);
    });
    return () => {
      active = false;
    };
  }, [client, propertyId, page]);

  const columns: TableColumn<PostItem>[] = [
    {
      key: 'title',
      header: labels.t('postTitle'),
      className: 'max-w-0',
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-foreground">{labels.title(row) || labels.propertyName(row)}</p>
          <p className="truncate text-label text-muted-foreground">{labels.kind(row.offerKind)}</p>
          <RecordNumber value={row.recordNumber} />
          <div className="text-label sm:hidden"><StatusDot tone={postTone(row.status)} label={labels.status(row.status)} /></div>
        </div>
      ),
    },
    { key: 'price', header: labels.t('price'), align: 'right', cell: (row) => <span className="whitespace-nowrap tabular-nums">{labels.price(row)}</span> },
    { key: 'status', header: labels.t('status'), hideBelow: 'sm', cell: (row) => <StatusDot tone={postTone(row.status)} label={labels.status(row.status)} /> },
    { key: 'updated', header: labels.t('updated'), hideBelow: 'md', cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatDateTime(row.updatedAt, timezone)}</span> },
  ];

  return {
    rows, total, page, setPage, pageSize: PAGE_SIZE, loading, columns,
    open: (row: PostItem) => navigate(`/posts/${encodeURIComponent(row.id)}`),
    labels: { title: labels.t('postsForProperty'), empty: labels.t('noPostsForProperty') },
  };
};
