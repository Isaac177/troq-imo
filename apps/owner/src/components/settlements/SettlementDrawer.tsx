import { cn, Num, RecordNumber } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { Button, Drawer, Skeleton, StatusDot } from '@mungini/ui-web';
import SettlementItemList from '@/components/settlements/SettlementItemList';
import { useSettlementDetail } from '@/hooks/settlements/useSettlementDetail';

type Props = {
  settlementId: string | null;
  ownerId: string;
  onClose: () => void;
};

export default function SettlementDrawer({ settlementId, ownerId, onClose }: Props) {
  const view = useSettlementDetail(settlementId, ownerId);
  const detail = view.detail;

  return (
    <Drawer
      open={settlementId !== null}
      onOpenChange={(open) => (open ? undefined : onClose())}
      title={view.labels.detailTitle}
      footer={<Button variant="outline" size="sm" onClick={onClose}>{view.labels.close}</Button>}
    >
      {view.loading && !detail ? (
        <div className="space-y-2"><Skeleton shape="line" /><Skeleton shape="line" /><Skeleton shape="block" /></div>
      ) : null}
      {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
      {detail ? (
        <div className="flex flex-col gap-4">
          <dl className="grid grid-cols-1 gap-3 text-body sm:grid-cols-2">
            <div>
              <dt className="text-label text-muted-foreground">{view.labels.recordNumber}</dt>
              <dd><RecordNumber value={detail.recordNumber} /></dd>
            </div>
            <div>
              <dt className="text-label text-muted-foreground">{view.labels.state}</dt>
              <dd><StatusDot tone={view.stateTone} label={view.stateLabel} /></dd>
            </div>
            <div>
              <dt className="text-label text-muted-foreground">{view.labels.period}</dt>
              <dd className="whitespace-nowrap tabular-nums text-muted-foreground">{view.periodText}</dd>
            </div>
            <div>
              <dt className="text-label text-muted-foreground">{view.labels.reservationCount}</dt>
              <dd className={cn(textTones.count, 'tabular-nums')}><Num value={detail.reservationCount} /></dd>
            </div>
            <div>
              <dt className="text-label text-muted-foreground">{view.labels.commissionTotal}</dt>
              <dd className={cn(textTones.count, 'whitespace-nowrap font-medium tabular-nums')}>{view.commissionText}</dd>
            </div>
            {detail.paymentRef ? (
              <div>
                <dt className="text-label text-muted-foreground">{view.labels.paymentReference}</dt>
                <dd className={cn(textTones.identity, 'break-words')}>{detail.paymentRef}</dd>
              </div>
            ) : null}
            <div>
              <dt className="text-label text-muted-foreground">{view.labels.updated}</dt>
              <dd className="whitespace-nowrap tabular-nums text-muted-foreground">{view.updatedText}</dd>
            </div>
          </dl>

          <div className="border-t border-border pt-3">
            <SettlementItemList view={view} />
          </div>
        </div>
      ) : null}
    </Drawer>
  );
}
