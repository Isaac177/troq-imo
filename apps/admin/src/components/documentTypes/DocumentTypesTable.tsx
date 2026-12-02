import { EmptyState, PagedTable } from '@mungini/ui-web';
import type { AdminDocumentTypesView } from '@/hooks/documentTypes/useAdminDocumentTypes';

type Props = { view: AdminDocumentTypesView };

export default function DocumentTypesTable({ view }: Props) {
  return (
    <PagedTable
      rows={view.rows}
      columns={view.columns}
      getRowId={(row) => row.code}
      page={view.page}
      pageSize={view.pageSize}
      total={view.total}
      onPageChange={view.setPage}
      ariaLabel={view.labels.table}
      loading={view.loading}
      error={view.error}
      onRowClick={view.editor.openEdit}
      rowActions={view.rowActions}
      emptyState={<EmptyState title={view.labels.empty} description={view.labels.emptyHint} />}
    />
  );
}
