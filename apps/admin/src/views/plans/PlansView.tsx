import { Plus } from 'lucide-react';
import { Button, EmptyState, PagedTable, Section, Select } from '@mungini/ui-web';
import PlanFormDialog from '@/components/plans/PlanFormDialog';
import PlanLimitsDialog from '@/components/planLimits/PlanLimitsDialog';
import { usePlans } from '@/hooks/plans/usePlans';

export default function PlansView() {
  const view = usePlans();
  const t = view.labels.t;
  return (
    <>
      <Section
        title={t('title')}
        description={t('subtitle')}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-full sm:w-[160px]"><Select options={view.statusOptions} value={view.status} onValueChange={view.setStatus} ariaLabel={t('status')} /></div>
            <Button variant="primary" size="sm" icon={<Plus />} collapseLabel aria-label={t('newPlan')} title={t('newPlan')} onClick={view.startCreate}>{t('newPlan')}</Button>
          </div>
        }
      >
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
        <PagedTable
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
      </Section>
      <PlanFormDialog open={view.creating || view.editing !== null} plan={view.editing} onClose={view.closeForm} onSaved={view.onSaved} />
      <PlanLimitsDialog plan={view.limitsPlan} planName={view.limitsPlan ? view.labels.planName(view.limitsPlan) : ''} onClose={view.closeLimits} onSaved={view.onLimitsSaved} />
    </>
  );
}
