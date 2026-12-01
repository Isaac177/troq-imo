import { EmptyState, PagedTable } from '@mungini/ui-web';
import { useAnalyticsPropertyColumns } from '../hooks/useAnalyticsPropertyColumns';
import type { AnalyticsPage } from '../hooks/useAnalytics';

export default function AnalyticsProperties({ view }: { view: AnalyticsPage }) {
  const columns = useAnalyticsPropertyColumns(view.format);
  const rows = view.data?.properties ?? [];
  return (
    <PagedTable
      rows={rows}
      columns={columns}
      getRowId={(row) => row.propertyId ?? 'standalone'}
      page={1}
      pageSize={Math.max(1, rows.length)}
      total={rows.length}
      onPageChange={() => undefined}
      ariaLabel={view.labels.properties}
      loading={view.loading}
      emptyState={<EmptyState title={view.labels.noPostsTitle} />}
    />
  );
}
