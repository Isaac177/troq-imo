import { Link } from 'react-router-dom';
import { CalendarClock, Layers, ListChecks, Ticket } from 'lucide-react';
import { Button, EmptyState, PagedTable, Section, Select, StatCard } from '@mungini/ui-web';
import PlanPendingNotice from '@/components/plans/PlanPendingNotice';
import PlanRequestDialog from '@/components/plans/PlanRequestDialog';
import { useOwnerPlan } from '@/hooks/plans/useOwnerPlan';

export default function PlanView() {
  const view = useOwnerPlan();

  if (!view.hasOwner) {
    return (
      <Section title={view.labels.title} description={view.labels.subtitle}>
        <EmptyState title={view.labels.noOwner} action={<Button asChild variant="primary" size="sm"><Link to="/onboarding">{view.labels.noOwnerAction}</Link></Button>} />
      </Section>
    );
  }

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Section
        title={view.labels.title}
        description={view.labels.subtitle}
        actions={
          view.owners.length > 1 ? (
            <div className="w-full sm:w-[180px]">
              <Select options={view.owners.map((owner) => ({ value: owner.ownerId, label: owner.displayName }))} value={view.ownerId} onValueChange={view.setOwnerId} ariaLabel={view.labels.title} />
            </div>
          ) : null
        }
      >
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        {view.notice ? <p role="status" className="text-label text-foreground">{view.notice}</p> : null}
        {view.loading && !view.quota ? <p className="text-body text-muted-foreground">{view.labels.loading}</p> : null}
        {view.quota ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard label={view.labels.currentPlan} value={view.currentName} tone="identity" icon={<Layers />} />
              <StatCard label={view.labels.postsUsed} value={view.usage} tone="count" icon={<ListChecks />} />
              <StatCard label={view.labels.postsRemaining} value={view.remaining} tone="positive" icon={<Ticket />} />
              <StatCard label={view.labels.endsOn} value={view.endsOn} tone="attention" icon={<CalendarClock />} />
            </div>
            <PlanPendingNotice view={view} />
          </div>
        ) : null}
      </Section>

      <Section title={view.labels.availablePlans}>
        <PagedTable
          rows={view.plans}
          columns={view.planColumns}
          getRowId={(row) => row.id}
          page={view.plansPage}
          pageSize={view.pageSize}
          total={view.plansTotal}
          onPageChange={view.setPlansPage}
          ariaLabel={view.labels.availablePlans}
          loading={view.loading}
          emptyState={<EmptyState title={view.labels.emptyPlans} />}
        />
      </Section>

      <Section title={view.labels.history}>
        <PagedTable
          rows={view.payments}
          columns={view.paymentColumns}
          getRowId={(row) => row.id}
          page={view.paymentsPage}
          pageSize={view.pageSize}
          total={view.paymentsTotal}
          onPageChange={view.setPaymentsPage}
          ariaLabel={view.labels.history}
          loading={view.loading}
          emptyState={<EmptyState title={view.labels.empty} />}
        />
      </Section>
      <PlanRequestDialog view={view} />
    </div>
  );
}
