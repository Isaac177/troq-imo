import { Coins, Download, Search } from 'lucide-react';
import { Button, DateRangePicker, EmptyState, Input, PagedTable, SegmentedControl, Section, Select } from '@mungini/ui-web';
import CreditPurchaseDialog from '@/components/assistantCredits/CreditPurchaseDialog';
import MovementsTable from '@/components/assistantCredits/MovementsTable';
import PaymentsSummaryCards from '@/components/assistantCredits/PaymentsSummaryCards';
import CreditAdjustDialog from '@/components/assistantConsumption/CreditAdjustDialog';
import { useAssistantPayments } from '@/hooks/assistantCredits/useAssistantPayments';

export default function AssistantCreditsView() {
  const view = useAssistantPayments();
  const t = view.t;
  const purchases = view.purchases;
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Section
        title={t('title')}
        description={t('subtitle')}
        actions={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <DateRangePicker value={view.range} onChange={view.setRange} placeholder={t('allDates')} ariaLabel={t('dates')} clearable />
            <Input type="search" value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={t('search')} aria-label={t('search')} leadingIcon={<Search />} />
            <Button variant="outline" icon={<Download />} collapseLabel aria-label={view.exporter.label} title={view.exporter.label} loading={view.exporter.exporting} onClick={view.exporter.run} className="self-start sm:self-auto">{view.exporter.label}</Button>
            {view.adjust.allowed ? (
              <Button variant="outlinePositive" icon={<Coins />} collapseLabel aria-label={view.adjustLabel} title={view.adjustLabel} onClick={() => view.adjust.openFor(null)} className="self-start sm:self-auto">{view.adjustLabel}</Button>
            ) : null}
          </div>
        }
      >
        {view.exporter.message ? <p role="status" className={view.exporter.failed ? 'text-label text-destructive' : 'text-label text-muted-foreground'}>{view.exporter.message}</p> : null}
        {view.adjust.notice ? <p role="status" className="text-label text-muted-foreground">{view.adjust.notice}</p> : null}
        {view.summary.error ? <p role="alert" className="text-label text-destructive">{view.summary.error}</p> : null}
        <PaymentsSummaryCards view={view.summary} />
        <SegmentedControl items={view.tabs} value={view.tab} onChange={view.setTab} ariaLabel={t('title')} size="sm" />
        {view.tab === 'payments' ? (
          <div className="flex flex-col gap-3">
            <div className="w-full sm:w-[200px]"><Select options={purchases.statusOptions} value={purchases.status} onValueChange={purchases.setStatus} ariaLabel={t('status')} /></div>
            {purchases.error ? <p role="alert" className="text-label text-destructive">{purchases.error}</p> : null}
            <PagedTable
              rows={purchases.rows}
              columns={purchases.columns}
              getRowId={(row) => row.id}
              onRowClick={purchases.open}
              page={purchases.page}
              pageSize={purchases.pageSize}
              total={purchases.total}
              onPageChange={purchases.setPage}
              ariaLabel={t('tabPayments')}
              loading={purchases.loading}
              emptyState={<EmptyState title={t('empty')} />}
            />
          </div>
        ) : (
          <MovementsTable view={view.movements} />
        )}
      </Section>
      <CreditPurchaseDialog view={purchases} />
      <CreditAdjustDialog view={view.adjust} />
    </div>
  );
}
