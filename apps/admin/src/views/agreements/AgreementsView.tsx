import { Plus, ShieldAlert } from 'lucide-react';
import { Button, EmptyState, PagedTable, Section, Select } from '@mungini/ui-web';
import AgreementConfirmDialog from '@/components/agreements/AgreementConfirmDialog';
import AgreementCreateDialog from '@/components/agreements/AgreementCreateDialog';
import AgreementPreviewDrawer from '@/components/agreements/AgreementPreviewDrawer';
import { useAgreements } from '@/hooks/agreements/useAgreements';

export default function AgreementsView() {
  const view = useAgreements();
  return (
    <>
      <Section
        title={view.labels.title}
        description={view.labels.subtitle}
        actions={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <div className="w-full sm:w-[180px]">
              <Select options={view.statusOptions} value={view.status} onValueChange={view.setStatus} ariaLabel={view.labels.status} />
            </div>
            <Button icon={<Plus />} collapseLabel onClick={view.create.openDialog}>{view.labels.newDraft}</Button>
          </div>
        }
      >
        {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
        {view.forbidden ? (
          <EmptyState title={view.labels.forbidden} description={view.labels.forbiddenHint} icon={<ShieldAlert />} />
        ) : (
          <PagedTable
            rows={view.rows}
            columns={view.columns}
            getRowId={(row) => row.id}
            page={view.page}
            pageSize={view.pageSize}
            total={view.total}
            onPageChange={view.setPage}
            ariaLabel={view.labels.title}
            loading={view.loading}
            error={view.error}
            onRowClick={view.openPreview}
            emptyState={
              <EmptyState
                title={view.labels.empty}
                description={view.labels.emptyHint}
                action={<Button variant="outline" size="sm" onClick={view.create.openDialog}>{view.labels.newDraft}</Button>}
              />
            }
          />
        )}
      </Section>
      <AgreementCreateDialog create={view.create} />
      <AgreementPreviewDrawer preview={view.preview} open={view.previewOpen} onClose={view.closePreview} />
      <AgreementConfirmDialog confirm={view.confirm} />
    </>
  );
}
