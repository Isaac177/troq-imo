import { Plus, ShieldAlert } from 'lucide-react';
import { Button, EmptyState, FadeIn, PagedTable, Section, Select, Skeleton } from '@mungini/ui-web';
import SettlementActionsDialog from '@/components/settlements/SettlementActionsDialog';
import SettlementCreateDialog from '@/components/settlements/SettlementCreateDialog';
import SettlementDetailDrawer from '@/components/settlements/SettlementDetailDrawer';
import { useSettlements } from '@/hooks/settlements/useSettlements';

export default function SettlementsView() {
  const view = useSettlements();

  if (view.forbidden) {
    return (
      <Section title={view.labels.title} description={view.labels.subtitle}>
        <EmptyState title={view.labels.forbidden} description={view.labels.forbiddenHint} icon={<ShieldAlert />} />
      </Section>
    );
  }

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Section
        title={view.labels.title}
        description={view.labels.subtitle}
        actions={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <div className="w-full sm:w-[220px]">
              <Select
                options={view.hostOptions}
                value={view.hostId}
                onValueChange={view.changeHost}
                ariaLabel={view.labels.host}
                placeholder={view.labels.hostPlaceholder}
              />
            </div>
            <div className="w-full sm:w-[160px]">
              <Select options={view.stateOptions} value={view.state} onValueChange={view.setState} ariaLabel={view.labels.state} />
            </div>
            <Button icon={<Plus />} collapseLabel disabled={view.hostLoading || view.hostsEmpty} onClick={view.create.openDialog}>
              {view.labels.newBatch}
            </Button>
          </div>
        }
      >
        {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
        {view.hostLoading ? <Skeleton shape="block" /> : null}
        {!view.hostLoading && view.hostsEmpty ? <EmptyState title={view.labels.noHost} description={view.labels.noHostHint} /> : null}
        {!view.hostLoading && !view.hostsEmpty ? (
          <FadeIn swapKey={view.tableKey}>
            <PagedTable
              rows={view.rows}
              columns={view.columns}
              getRowId={view.rowId}
              page={view.page}
              pageSize={view.pageSize}
              total={view.total}
              onPageChange={view.setPage}
              ariaLabel={view.labels.title}
              loading={view.loading}
              error={view.error}
              onRowClick={view.openRow}
              emptyState={
                <EmptyState
                  title={view.labels.empty}
                  description={view.labels.emptyHint}
                  action={<Button variant="outline" size="sm" onClick={view.create.openDialog}>{view.labels.newBatch}</Button>}
                />
              }
            />
          </FadeIn>
        ) : null}
      </Section>
      <SettlementDetailDrawer
        open={view.selectedId !== null}
        detail={view.detail}
        actions={view.actions}
        onClose={view.closeDetail}
        onOpenChange={view.onDetailOpenChange}
      />
      <SettlementActionsDialog actions={view.actions} />
      <SettlementCreateDialog create={view.create} />
    </div>
  );
}
