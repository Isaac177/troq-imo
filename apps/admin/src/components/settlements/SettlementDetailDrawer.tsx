import { Ban, Banknote, Check } from 'lucide-react';
import { Button, Drawer, RecordNumber, Skeleton, StatusDot } from '@mungini/ui-web';
import PayoutAccountBlock from '@/components/settlements/PayoutAccountBlock';
import SettlementFacts from '@/components/settlements/SettlementFacts';
import SettlementItemsTable from '@/components/settlements/SettlementItemsTable';
import type { SettlementActions } from '@/hooks/settlements/useSettlementActions';
import type { SettlementDetailView } from '@/hooks/settlements/useSettlementDetail';

type Props = { open: boolean; detail: SettlementDetailView; actions: SettlementActions; onClose: () => void; onOpenChange: (open: boolean) => void };

export default function SettlementDetailDrawer({ open, detail, actions, onClose, onOpenChange }: Props) {
  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      title={detail.labels.title}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>{detail.labels.close}</Button>
          {detail.canFail ? <Button variant="outlineDanger" icon={<Ban />} collapseLabel onClick={() => actions.request('fail')}>{actions.labels.fail}</Button> : null}
          {detail.canApprove ? <Button variant="primary" icon={<Check />} collapseLabel onClick={() => actions.request('approve')}>{actions.labels.approve}</Button> : null}
          {detail.canPay ? <Button variant="primary" icon={<Banknote />} collapseLabel onClick={() => actions.request('pay')}>{actions.labels.pay}</Button> : null}
        </>
      }
    >
      <div className="flex flex-col gap-4 pt-1">
        {detail.loading && !detail.detail ? (
          <div className="space-y-2">
            <Skeleton shape="line" />
            <Skeleton shape="line" />
            <Skeleton shape="block" />
          </div>
        ) : null}
        {detail.error ? <p role="alert" className="text-label text-destructive">{detail.error}</p> : null}
        {detail.detail ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <RecordNumber value={detail.recordNumber} />
              <StatusDot tone={detail.stateTone} label={detail.stateLabel} />
            </div>
            <SettlementFacts facts={detail.facts} />
            <div className="border-t border-border pt-3">
              <SettlementItemsTable
                title={detail.labels.items}
                empty={detail.labels.itemsEmpty}
                items={detail.items}
                labels={{
                  reference: detail.labels.itemReference,
                  rate: detail.labels.itemRate,
                  base: detail.labels.itemBase,
                  commission: detail.labels.itemCommission,
                  earned: detail.labels.itemEarned,
                }}
              />
            </div>
            <div className="border-t border-border pt-3">
              {detail.payout.loading ? (
                <Skeleton shape="line" />
              ) : (
                <PayoutAccountBlock
                  title={detail.labels.payoutTitle}
                  lines={detail.payout.lines}
                  missing={detail.payout.missing}
                  error={detail.payout.error}
                  missingLabel={detail.labels.payoutMissing}
                  errorLabel={detail.labels.payoutError}
                />
              )}
            </div>
          </>
        ) : null}
      </div>
    </Drawer>
  );
}
