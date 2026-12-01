import BulkLayer from '@/components/bulk/BulkLayer';
import { useCreditPurchasesBulk } from '@/hooks/bulk/useCreditPurchasesBulk';
import { EmptyState, PagedTable, Section, Select } from '@mungini/ui-web';
import CreditPurchaseDialog from '@/components/assistantCredits/CreditPurchaseDialog';
import { useCreditPurchases } from '@/hooks/assistantCredits/useCreditPurchases';

export default function AssistantCreditsView() {
  const view = useCreditPurchases();
  const bulk = useCreditPurchasesBulk(view);
  const t = view.t;
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Section
        title={t('title')}
        description={t('subtitle')}
        actions={<div className="w-full sm:w-[180px]"><Select options={view.statusOptions} value={view.status} onValueChange={view.setStatus} ariaLabel={t('status')} /></div>}
      >
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
        <PagedTable
          selection={bulk.selection}
          rows={view.rows}
          columns={view.columns}
          getRowId={(row) => row.id}
          onRowClick={view.open}
          page={view.page}
          pageSize={view.pageSize}
          total={view.total}
          onPageChange={view.setPage}
          ariaLabel={t('title')}
          loading={view.loading}
          emptyState={<EmptyState title={t('empty')} />}
        />
        <BulkLayer layer={bulk.layer} />
      </Section>
      <CreditPurchaseDialog view={view} />
    </div>
  );
}
