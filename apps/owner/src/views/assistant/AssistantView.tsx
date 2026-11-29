import { EmptyState, PagedTable, Section, Select } from '@mungini/ui-web';
import AssistantRequestForm from '@/components/assistant/AssistantRequestForm';
import { useAssistantTasks } from '@/hooks/assistant/useAssistantTasks';

export default function AssistantView() {
  const view = useAssistantTasks();
  const t = view.labels.translate;
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Section title={t('title')} description={t('subtitle')}>
        <AssistantRequestForm view={view} />
      </Section>
      <Section
        title={t('request')}
        actions={<div className="w-full sm:w-[200px]"><Select options={view.statusOptions} value={view.status} onValueChange={view.setStatus} ariaLabel={t('status')} /></div>}
      >
        <PagedTable
          rows={view.items}
          columns={view.columns}
          getRowId={(row) => row.id}
          onRowClick={view.openTask}
          page={view.page}
          pageSize={view.pageSize}
          total={view.total}
          onPageChange={view.setPage}
          ariaLabel={t('title')}
          loading={view.loading}
          emptyState={<EmptyState title={t('listEmpty')} />}
        />
      </Section>
    </div>
  );
}
