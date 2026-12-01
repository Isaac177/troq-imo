import { EmptyState, PagedTable, Section, Select, UnderlineTabs, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import CreditCalculator from '@/components/assistant/credits/CreditCalculator';
import CreditCheckout from '@/components/assistant/credits/CreditCheckout';
import CreditPackGrid from '@/components/assistant/credits/CreditPackGrid';
import { useAssistantCredits } from '@/hooks/assistant/useAssistantCredits';
import { useCreditLedger } from '@/hooks/assistant/useCreditLedger';
import { useCreditTabs } from '@/hooks/assistant/useCreditTabs';

export default function CreditsView() {
  const view = useAssistantCredits();
  const ledger = useCreditLedger(view.ownerId, view.reload);
  const t = view.t;
  const tabs = useCreditTabs(t);
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 md:gap-6">
      <Section
        title={t('title')}
        description={t('subtitle')}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {view.owners.length > 1 ? <div className="w-[180px]"><Select options={view.ownerOptions} value={view.ownerId} onValueChange={view.setOwnerId} ariaLabel={t('owner')} /></div> : null}
            {view.usage.ready ? <p className="text-label text-muted-foreground">{t('balance')}: <span className={cn('font-semibold tabular-nums', textTones.positive)}>{view.usage.balanceExact} {t('creditsUnit')}</span></p> : null}
          </div>
        }
      >
        <div className="flex flex-col gap-5">
          <UnderlineTabs items={tabs.items} value={tabs.tab} onChange={tabs.choose} ariaLabel={tabs.label} />
          {tabs.tab === 'buy' ? (
            <div className="flex animate-rise flex-col gap-5">
              <CreditPackGrid view={view} />
              <CreditCalculator view={view} />
              <CreditCheckout view={view} />
            </div>
          ) : null}
          {tabs.tab === 'purchases' ? (
            <div className="animate-rise">
              <PagedTable
                rows={view.rows}
                columns={view.columns}
                getRowId={(row) => row.id}
                page={view.page}
                pageSize={view.pageSize}
                total={view.total}
                onPageChange={view.setPage}
                ariaLabel={t('historyTitle')}
                loading={view.loading}
                emptyState={<EmptyState title={t('empty')} />}
              />
            </div>
          ) : null}
          {tabs.tab === 'movements' ? (
            <div className="flex animate-rise flex-col gap-3">
              {ledger.error ? <p role="alert" className={cn('text-label', textTones.problem)}>{ledger.error}</p> : null}
              <PagedTable
                rows={ledger.rows}
                columns={ledger.columns}
                getRowId={(row) => row.id}
                page={ledger.page}
                pageSize={ledger.pageSize}
                total={ledger.total}
                onPageChange={ledger.setPage}
                ariaLabel={ledger.t('ledgerTitle')}
                loading={ledger.loading}
                emptyState={<EmptyState title={ledger.t('ledgerEmpty')} />}
              />
            </div>
          ) : null}
        </div>
      </Section>
    </div>
  );
}
