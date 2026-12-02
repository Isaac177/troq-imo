import { Plus } from 'lucide-react';
import { Button, ConfirmDialog, EmptyState, PagedTable } from '@mungini/ui-web';
import MountFormDialog from './MountFormDialog';
import { useCategoryMounts } from '@/hooks/categories/useCategoryMounts';

type Props = { categoryId: string };

export default function CategoryAttributesPanel({ categoryId }: Props) {
  const view = useCategoryMounts(categoryId);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-title font-semibold">{view.labels.title}</h2>
          <p className="text-label text-muted-foreground">{view.labels.subtitle}</p>
        </div>
        <Button icon={<Plus />} collapseLabel aria-label={view.labels.add} title={view.labels.add} onClick={view.editor.openCreate}>{view.labels.add}</Button>
      </div>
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
        onRowClick={view.editor.openEdit}
        rowActions={view.rowActions}
        emptyState={<EmptyState title={view.labels.empty} description={view.labels.emptyHint} />}
      />
      <MountFormDialog editor={view.editor} />
      <ConfirmDialog
        open={view.removing !== null}
        onOpenChange={(open) => (open ? undefined : view.cancelRemove())}
        title={view.labels.removeTitle}
        description={view.labels.removeBody}
        confirmLabel={view.labels.remove}
        destructive
        loading={view.busy}
        onConfirm={() => void view.confirmRemove()}
      />
    </div>
  );
}
