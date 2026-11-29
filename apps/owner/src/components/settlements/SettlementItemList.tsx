import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { SettlementDetailView } from '@/hooks/settlements/useSettlementDetail';

type Props = { view: SettlementDetailView };

export default function SettlementItemList({ view }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-label text-muted-foreground">{view.labels.items}</p>
      {view.items.length === 0 ? (
        <p className="text-body text-muted-foreground">{view.labels.itemsEmpty}</p>
      ) : (
        <ul className="divide-y divide-border">
          {view.items.map((item) => (
            <li key={item.id} className="py-2.5 first:pt-0">
              <div className="flex items-start justify-between gap-3">
                <p className={item.referenceMissing ? 'min-w-0 break-words text-body text-muted-foreground' : 'min-w-0 break-words text-body font-medium text-foreground'}>{item.reference}</p>
                <p className={cn(textTones.count, 'shrink-0 whitespace-nowrap text-body font-medium tabular-nums')}>{item.commissionText}</p>
              </div>
              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-label text-muted-foreground">
                <span className="tabular-nums">{view.labels.itemRate} {item.rateText}</span>
                <span className="tabular-nums">{view.labels.itemBase} {item.baseText}</span>
                <span className="tabular-nums">{view.labels.itemEarned} {item.earnedText}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
