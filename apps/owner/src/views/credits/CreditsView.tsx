import { Link } from 'react-router-dom';
import { Percent, Smartphone, Wallet } from 'lucide-react';
import { Button, EmptyState, PagedTable, Section, Select, StatCard, StatusDot } from '@mungini/ui-web';
import TopupDrawer from '@/components/credits/TopupDrawer';
import TopupHistory from '@/components/credits/TopupHistory';
import { useOwnerCredits } from '@/hooks/credits/useOwnerCredits';
import { useTopupPanel } from '@/hooks/credits/useTopupPanel';

export default function CreditsView() {
  const view = useOwnerCredits();
  const topup = useTopupPanel(view.ownerId, view.timezone, view.refresh);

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
          <div className="flex items-center gap-2">
            {view.owners.length > 1 ? (
              <div className="w-[140px] sm:w-[180px]">
                <Select options={view.owners.map((owner) => ({ value: owner.ownerId, label: owner.displayName }))} value={view.ownerId} onValueChange={view.setOwnerId} ariaLabel={view.labels.title} />
              </div>
            ) : null}
            <Button variant="primary" size="sm" collapseLabel icon={<Smartphone />} aria-label={topup.form.t('topup.action')} title={topup.form.t('topup.action')} onClick={() => topup.changeOpen(true)}>
              {topup.form.t('topup.action')}
            </Button>
          </div>
        }
      >
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        {view.loading && !view.summary ? <p className="text-body text-muted-foreground">{view.labels.loading}</p> : null}
        {view.summary ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <StatCard label={view.labels.balance} value={view.balance} tone="positive" icon={<Wallet />} hint={view.labels.lowThreshold + ' ' + view.threshold} />
              <StatCard label={view.labels.commissionRate} value={view.rate} tone="count" icon={<Percent />} />
            </div>
            <div className="flex flex-wrap items-center gap-2 text-body">
              <span className="text-label text-muted-foreground">{view.labels.status}</span>
              <StatusDot tone={view.statusTone} label={view.status} />
            </div>
          </div>
        ) : null}
      </Section>

      <Section title={topup.form.t('topup.historyTitle')}>
        <TopupHistory panel={topup} />
      </Section>

      <Section title={view.labels.ledger}>
        <PagedTable
          rows={view.rows}
          columns={view.columns}
          getRowId={(row) => row.id}
          page={view.page}
          pageSize={view.pageSize}
          total={view.total}
          onPageChange={view.setPage}
          ariaLabel={view.labels.ledger}
          loading={view.loading}
          emptyState={<EmptyState title={view.labels.empty} />}
        />
      </Section>
      <TopupDrawer panel={topup} />
    </div>
  );
}
