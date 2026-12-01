import { EmptyState, PagedTable } from '@mungini/ui-web';
import type { AnalyticsPage } from '../hooks/useAnalytics';
import { useAnalyticsPostColumns } from '../hooks/useAnalyticsPostColumns';

export default function AnalyticsPosts({ view }: { view: AnalyticsPage }) {
  const columns = useAnalyticsPostColumns(view.format);
  const posts = view.data?.posts ?? [];
  return (
    <PagedTable
      rows={posts}
      columns={columns}
      getRowId={(row) => row.offerId}
      page={1}
      pageSize={Math.max(1, posts.length)}
      total={posts.length}
      onPageChange={() => undefined}
      ariaLabel={view.labels.posts}
      loading={view.loading}
      emptyState={<EmptyState title={view.labels.noPostsTitle} />}
    />
  );
}
