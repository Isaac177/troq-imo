import BulkLayer from '@/components/bulk/BulkLayer';
import { usePaymentsBulk } from '@/hooks/bulk/usePaymentsBulk';
import { EmptyState, Input, PagedTable, Section, Select } from '@mungini/ui-web';
import PaymentDialog from '@/components/plans/PaymentDialog';
import { usePayments } from '@/hooks/plans/usePayments';

export default function PlanPaymentsView() {
  const view = usePayments();
  const bulk = usePaymentsBulk(view);
  const t = view.labels.t;
  return (
    <>
      <Section title={t('paymentsTitle')} description={t('paymentsSubtitle')}>
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Input value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={t('search')} aria-label={t('search')} />
          <Select options={view.statusOptions} value={view.status} onValueChange={view.setStatus} ariaLabel={t('status')} />
        </div>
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
          ariaLabel={t('paymentsTitle')}
          loading={view.loading}
          emptyState={<EmptyState title={t('paymentsEmpty')} />}
        />
        <BulkLayer layer={bulk.layer} />
      </Section>
      <PaymentDialog view={view} />
    </>
  );
}
