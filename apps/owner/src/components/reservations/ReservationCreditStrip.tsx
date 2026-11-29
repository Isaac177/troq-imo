import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { Wallet } from 'lucide-react';
import { StatusDot } from '@mungini/ui-web';
import type { ReservationCreditStripView } from '@/types/reservations/reservations';

export default function ReservationCreditStrip({ credit }: { credit: ReservationCreditStripView }) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3 border-b border-border pb-3">
      <div className="flex min-w-0 items-center gap-2">
        <Wallet className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className="hidden text-label text-muted-foreground sm:inline">{credit.balanceLabel}</span>
        <span className={cn(textTones.positive, 'truncate text-[15px] font-semibold tabular-nums md:text-title')}>{credit.balance}</span>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <StatusDot tone={credit.tone} label={credit.status} />
        <span className="hidden text-label text-muted-foreground sm:inline">{credit.rateLabel}</span>
        <span className={cn(textTones.identity, 'text-body font-medium tabular-nums')}>{credit.rate}</span>
      </div>
    </div>
  );
}
