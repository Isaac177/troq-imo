import { EmptyState, PagedTable } from '@mungini/ui-web';
import type { AdminSellerTrustView } from '@/hooks/sellerTrust/useAdminSellerTrust';

type Props = { view: AdminSellerTrustView };

export default function SellerTrustTable({ view }: Props) {
  return (
    <PagedTable
      rows={view.rows}
      columns={view.columns}
      getRowId={(row) => row.ownerId}
      page={view.page}
      pageSize={view.pageSize}
      total={view.total}
      onPageChange={view.setPage}
      ariaLabel={view.labels.table}
      loading={view.loading}
      error={view.error}
      onRowClick={view.select}
      emptyState={<EmptyState title={view.labels.empty} description={view.labels.emptyHint} />}
    />
  );
}
