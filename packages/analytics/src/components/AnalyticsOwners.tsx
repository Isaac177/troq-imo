import { EmptyState, PagedTable } from '@mungini/ui-web';
import type { AnalyticsPage } from '../hooks/useAnalytics';
import { useAnalyticsOwnerColumns } from '../hooks/useAnalyticsOwnerColumns';

export default function AnalyticsOwners({ view }: { view: AnalyticsPage }) {
  const columns = useAnalyticsOwnerColumns(view.format);
  const rows = view.data?.owners ?? [];
  return (
    <PagedTable
      rows={rows}
      columns={columns}
      getRowId={(row) => row.ownerId}
      page={1}
      pageSize={Math.max(1, rows.length)}
      total={rows.length}
      onPageChange={() => undefined}
      ariaLabel={view.labels.owners}
      loading={view.loading}
      emptyState={<EmptyState title={view.labels.noPostsTitle} />}
    />
  );
}
