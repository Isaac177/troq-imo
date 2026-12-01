import { EmptyState, PagedTable } from '@mungini/ui-web';
import { usePropertyPosts } from '@/hooks/properties/usePropertyPosts';

type Props = { propertyId: string; timezone: string };

export default function PropertyPostsList({ propertyId, timezone }: Props) {
  const view = usePropertyPosts(propertyId, timezone);
  return (
    <div className="flex flex-col gap-2 border-t border-border pt-4">
      <p className="text-body font-semibold text-foreground">{view.labels.title}</p>
      <PagedTable
        rows={view.rows}
        columns={view.columns}
        getRowId={(row) => row.id}
        onRowClick={view.open}
        page={view.page}
        pageSize={view.pageSize}
        total={view.total}
        onPageChange={view.setPage}
        ariaLabel={view.labels.title}
        loading={view.loading}
        emptyState={<EmptyState title={view.labels.empty} />}
      />
    </div>
  );
}
