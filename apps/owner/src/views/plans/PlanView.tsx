import { Link } from 'react-router-dom';
import { CalendarClock, Layers, ListChecks, Ticket } from 'lucide-react';
import { Button, EmptyState, PagedTable, Section, Select, StatCard, UnderlineTabs } from '@mungini/ui-web';
import PayCurrencySelect from '@/components/billing/PayCurrencySelect';
import PlanCardGrid from '@/components/plans/PlanCardGrid';
import PlanPendingNotice from '@/components/plans/PlanPendingNotice';
import PlanRequestDialog from '@/components/plans/PlanRequestDialog';
import { useOwnerPlan } from '@/hooks/plans/useOwnerPlan';
import { usePlanTabs } from '@/hooks/plans/usePlanTabs';

export default function PlanView() {
  const view = useOwnerPlan();
  const tabs = usePlanTabs(view.translate);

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
              <StatCard label={view.labels.currentPlan} value={view.currentName} tone="identity" className="border-0 bg-muted/50" icon={<Layers />} />
              <StatCard label={view.labels.postsUsed} value={view.usage} tone="count" className="border-0 bg-muted/50" icon={<ListChecks />} />
              <StatCard label={view.labels.postsRemaining} value={view.remaining} tone="positive" className="border-0 bg-muted/50" icon={<Ticket />} />
              <StatCard label={view.labels.endsOn} value={view.endsOn} tone="attention" className="border-0 bg-muted/50" icon={<CalendarClock />} />
            </div>
            <PlanPendingNotice view={view} />
          </div>
        ) : null}
        <div className="flex flex-col gap-4">
          <UnderlineTabs items={tabs.items} value={tabs.tab} onChange={tabs.choose} ariaLabel={tabs.label} />
          {tabs.tab === 'plans' ? (
            <div className="animate-rise flex flex-col gap-3">
              <div className="w-full sm:w-[260px]"><PayCurrencySelect pay={view.payCurrency} /></div>
              <PlanCardGrid view={view} />
            </div>
          ) : null}
          {tabs.tab === 'history' ? (
            <div className="animate-rise">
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
            </div>
          ) : null}
        </div>
      </Section>

      <PlanRequestDialog view={view} />
    </div>
  );
}
