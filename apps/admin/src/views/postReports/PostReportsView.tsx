import BulkLayer from '@/components/bulk/BulkLayer';
import { useReportsBulk } from '@/hooks/bulk/useReportsBulk';
import { EmptyState, PagedTable, Section, Select } from '@mungini/ui-web';
import ReportDialog from '@/components/posts/ReportDialog';
import { useReportQueue } from '@/hooks/posts/useReportQueue';

export default function PostReportsView() {
  const view = useReportQueue();
  const bulk = useReportsBulk(view);
  const t = view.labels.t;
  return (
    <>
      <Section title={t('reportsTitle')} description={t('reportsSubtitle')}>
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Select options={view.statusOptions} value={view.status} onValueChange={view.setStatus} ariaLabel={t('status')} />
          <Select options={view.reasonOptions} value={view.reasonCode} onValueChange={view.setReasonCode} ariaLabel={t('reportReason')} />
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
          ariaLabel={t('reportsTitle')}
          loading={view.loading}
          emptyState={<EmptyState title={t('reportsEmpty')} />}
        />
        <BulkLayer layer={bulk.layer} />
      </Section>
      <ReportDialog view={view} />
    </>
  );
}
