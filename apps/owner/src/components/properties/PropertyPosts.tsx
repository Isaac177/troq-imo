import { Plus } from 'lucide-react';
import { Button, EmptyState, PagedTable, Section } from '@mungini/ui-web';
import { usePropertyPosts } from '@/hooks/properties/usePropertyPosts';

type Props = { ownerId: string | undefined; propertyId: string };

export default function PropertyPosts({ ownerId, propertyId }: Props) {
  const view = usePropertyPosts(ownerId, propertyId);
  return (
    <Section
      title={view.labels.title}
      actions={<Button size="sm" variant="primary" icon={<Plus />} collapseLabel aria-label={view.labels.create} title={view.labels.create} onClick={view.createPost}>{view.labels.create}</Button>}
    >
      {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
      <PagedTable
        rows={view.items}
        columns={view.columns}
        getRowId={(row) => row.id}
        onRowClick={view.openPost}
        page={view.page}
        pageSize={view.pageSize}
        total={view.total}
        onPageChange={view.setPage}
        ariaLabel={view.labels.title}
        loading={view.loading}
        emptyState={<EmptyState title={view.labels.empty} />}
      />
    </Section>
  );
}
