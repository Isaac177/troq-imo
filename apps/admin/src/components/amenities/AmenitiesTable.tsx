import { EmptyState, PagedTable } from '@mungini/ui-web';
import type { AdminAmenitiesView } from '@/hooks/amenities/useAdminAmenities';

type Props = { view: AdminAmenitiesView };

export default function AmenitiesTable({ view }: Props) {
  return (
    <PagedTable
      rows={view.amenities}
      columns={view.amenityColumns}
      getRowId={(row) => row.code}
      page={view.page}
      pageSize={view.pageSize}
      total={view.amenityTotal}
      onPageChange={view.setPage}
      ariaLabel={view.labels.amenitiesSection}
      loading={view.loading}
      error={view.error}
      onRowClick={view.openEditAmenity}
      emptyState={<EmptyState title={view.labels.empty} description={view.labels.emptyHint} />}
    />
  );
}
