import { EmptyState, PagedTable, Section, Select, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import CreditCalculator from '@/components/assistant/credits/CreditCalculator';
import CreditCheckout from '@/components/assistant/credits/CreditCheckout';
import CreditPackGrid from '@/components/assistant/credits/CreditPackGrid';
import { useAssistantCredits } from '@/hooks/assistant/useAssistantCredits';

export default function CreditsView() {
  const view = useAssistantCredits();
  const t = view.t;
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
          <CreditPackGrid view={view} />
          <CreditCalculator view={view} />
          <CreditCheckout view={view} />
        </div>
      </Section>
      <Section title={t('historyTitle')}>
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
      </Section>
    </div>
  );
}
