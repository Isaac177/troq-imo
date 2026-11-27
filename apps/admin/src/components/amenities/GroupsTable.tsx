import { EmptyState, PagedTable } from '@mungini/ui-web';
import type { AdminAmenitiesView } from '@/hooks/amenities/useAdminAmenities';

type Props = { view: AdminAmenitiesView };

export default function GroupsTable({ view }: Props) {
  return (
    <PagedTable
      rows={view.groups}
      columns={view.groupColumns}
      getRowId={(row) => row.code}
      page={view.page}
      pageSize={view.pageSize}
      total={view.groupTotal}
      onPageChange={view.setPage}
      ariaLabel={view.labels.groupsSection}
      loading={view.loading}
      error={view.error}
      onRowClick={view.openEditGroup}
      emptyState={<EmptyState title={view.labels.empty} description={view.labels.emptyHint} />}
    />
  );
}
