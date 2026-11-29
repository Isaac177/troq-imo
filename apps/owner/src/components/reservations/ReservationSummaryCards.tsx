import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { ReservationSummaryCard } from '@/types/reservations/reservations';

export default function ReservationSummaryCards({ items }: { items: ReservationSummaryCard[] }) {
  return (
    <div className="grid grid-cols-2 gap-2 transition-opacity duration-200 ease-in-out md:grid-cols-4 md:gap-3">
      {items.map((item) => (
        <div key={item.key} className="min-w-0 rounded-card bg-muted/40 px-3 py-2 md:px-4 md:py-2.5">
          <p className="truncate text-label text-muted-foreground">{item.label}</p>
          <p className={cn(textTones.identity, 'truncate text-[15px] font-semibold tabular-nums md:text-title')}>{item.value}</p>
        </div>
      ))}
    </div>
  );
}
