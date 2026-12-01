import { Sparkles } from 'lucide-react';
import { featureIcons } from '@/components/assistant/home/featureIcons';
import { cn } from '@mungini/ui-web';

type Props = { items: { key: string; label: string; prompt: string }[]; onPick: (prompt: string) => void };

export default function FeatureShowcase({ items, onPick }: Props) {
  return (
    <ul className="grid grid-cols-2 gap-2 md:grid-cols-4">
      {items.map((item, index) => {
        const Icon = featureIcons[item.key] ?? Sparkles;
        return (
        <li key={item.key} className="animate-rise" style={{ animationDelay: `${index * 60}ms` }}>
          <button
            type="button"
            onClick={() => onPick(item.prompt)}
            className={cn('flex h-full w-full flex-col items-start gap-3 rounded-xl bg-card p-3 text-left shadow-sm transition-colors duration-200 ease-in-out hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring')}
          >
            <Icon className="size-5 text-primary" aria-hidden="true" />
            <span className="text-body font-medium text-foreground">{item.label}</span>
          </button>
        </li>
        );
      })}
    </ul>
  );
}
