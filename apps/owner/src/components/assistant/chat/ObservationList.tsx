import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';

type Item = { id: string; room: string; condition: string; description: string; features: string[]; issues: string[]; confidence: string };
type Props = { items: Item[]; title: string; note: string; featuresLabel: string; issuesLabel: string; confidenceLabel: string };

export default function ObservationList({ items, title, note, featuresLabel, issuesLabel, confidenceLabel }: Props) {
  if (items.length === 0) return null;
  return (
    <div className="flex animate-rise flex-col gap-2">
      <p className={cn('text-body font-semibold', textTones.people)}>{title}</p>
      <p className="text-label text-muted-foreground">{note}</p>
      <ul className="flex flex-col divide-y divide-border">
        {items.map((item) => (
          <li key={item.id} className="flex flex-col gap-1 py-2">
            <p className={cn('text-body font-medium', textTones.people)}>{item.room} - {item.condition}{item.confidence ? ` - ${confidenceLabel} ${item.confidence}` : ''}</p>
            {item.description ? <p className="text-body text-foreground">{item.description}</p> : null}
            {item.features.length > 0 ? <p className="text-label text-muted-foreground">{featuresLabel}: {item.features.join(', ')}</p> : null}
            {item.issues.length > 0 ? <p className="text-label text-muted-foreground">{issuesLabel}: {item.issues.join(', ')}</p> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
