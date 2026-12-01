import { EmptyState, PagedTable, Section, Select } from '@mungini/ui-web';
import ChatReportDialog from '@/components/chat/ChatReportDialog';
import { useChatReports } from '@/hooks/chat/useChatReports';

export default function ChatReportsView() {
  const view = useChatReports();
  const labels = view.labels;
  return (
    <>
      <Section title={labels.title} description={labels.subtitle}>
        {view.error ? <p role="alert" className="text-label text-destructive">{labels.load}</p> : null}
        {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Select options={view.statusOptions} value={view.status} onValueChange={view.setStatus} ariaLabel={labels.status} />
        </div>
        <PagedTable
          rows={view.rows}
          columns={view.columns}
          getRowId={(row) => row.id}
          onRowClick={(row) => void view.open(row)}
          page={view.page}
          pageSize={view.pageSize}
          total={view.total}
          onPageChange={view.setPage}
          ariaLabel={labels.title}
          loading={view.loading}
          emptyState={<EmptyState title={labels.empty} />}
        />
      </Section>
      <ChatReportDialog view={view} />
    </>
  );
}
