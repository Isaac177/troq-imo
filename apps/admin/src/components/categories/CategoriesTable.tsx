import { EmptyState, PagedTable } from '@mungini/ui-web';
import type { AdminCategoriesView } from '@/hooks/categories/useAdminCategories';

type Props = { view: AdminCategoriesView };

export default function CategoriesTable({ view }: Props) {
  return (
    <PagedTable
      rows={view.rows}
      columns={view.columns}
      getRowId={(row) => row.id}
      page={view.page}
      pageSize={view.pageSize}
      total={view.total}
      onPageChange={view.setPage}
      ariaLabel={view.labels.table}
      loading={view.loading}
      error={view.error}
      onRowClick={view.openRow}
      rowActions={view.rowActions}
      emptyState={<EmptyState title={view.labels.empty} description={view.labels.emptyHint} />}
    />
  );
}
