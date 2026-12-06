import { Coins } from 'lucide-react';
import { Button, Drawer, EmptyState, PagedTable, SegmentedControl, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { ConsumptionOwnersView } from '@/hooks/assistantConsumption/useConsumptionOwners';
import type { CreditAdjustView } from '@/hooks/assistantConsumption/useCreditAdjust';
import type { OwnerHistoryView } from '@/hooks/assistantConsumption/useOwnerHistory';
import NameCell from '@/components/table/NameCell';

type Props = { owners: ConsumptionOwnersView; history: OwnerHistoryView; adjust: CreditAdjustView };

export default function OwnerHistoryDrawer({ owners, history, adjust }: Props) {
  const t = history.t;
  const owner = owners.selected;
  return (
    <Drawer
      open={owner !== null}
      onOpenChange={(open) => { if (!open) owners.close(); }}
      title={owner?.ownerName ?? ''}
      description={t('detailsTitle')}
      className="sm:w-[520px]"
      footer={adjust.allowed && owner ? <Button variant="outlinePositive" icon={<Coins />} onClick={() => adjust.openFor(owner)}>{t('adjust')}</Button> : undefined}
    >
      <div className="flex flex-col gap-3">
        {owner ? <NameCell name={owner.ownerName} ownerId={owner.ownerId} /> : null}
        {owner && !owner.assistantEnabled ? <p className={cn('text-label', textTones.problem)}>{t('assistantOff')}</p> : null}
        <SegmentedControl size="sm" ariaLabel={t('detailsTitle')} items={history.tabItems} value={history.tab} onChange={(value) => history.setTab(value === 'tasks' ? 'tasks' : 'ledger')} />
        {history.error ? <p role="alert" className={cn('text-label', textTones.problem)}>{history.error}</p> : null}
        {history.tab === 'ledger' ? (
          <PagedTable rows={history.ledger} columns={history.ledgerColumns} getRowId={(row) => row.id} page={history.ledgerPage} pageSize={history.pageSize} total={history.ledgerTotal} onPageChange={history.setLedgerPage} ariaLabel={t('ledgerTab')} loading={history.loading} emptyState={<EmptyState title={t('noLedger')} />} />
        ) : (
          <PagedTable rows={history.tasks} columns={history.taskColumns} getRowId={(row) => row.id} page={history.taskPage} pageSize={history.pageSize} total={history.taskTotal} onPageChange={history.setTaskPage} ariaLabel={t('tasksTab')} loading={history.loading} emptyState={<EmptyState title={t('noTasks')} />} />
        )}
      </div>
    </Drawer>
  );
}
