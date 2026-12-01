import Link from 'next/link';
import { Home, MapPin, Tag } from 'lucide-react';
import { cn } from '@mungini/ui-web';
import type { SuggestionGroup } from '@/types/search/suggest';

type Props = { groups: SuggestionGroup[]; active: string | undefined; onPick: () => void };

const icons = { offers: Home, places: MapPin, types: Tag };

export default function SearchSuggestions({ groups, active, onPick }: Props) {
  return (
    <div role="listbox" className="absolute inset-x-0 top-full z-40 mt-1 flex max-h-[70dvh] animate-pop-in flex-col gap-2 overflow-y-auto rounded-card border border-border bg-popover p-2 text-popover-foreground shadow-elevated">
      {groups.map((group) => {
        const Icon = icons[group.key];
        return (
          <div key={group.key} className="flex flex-col gap-0.5">
            <p className="px-2 text-label text-muted-foreground">{group.title}</p>
            {group.items.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                role="option"
                aria-selected={item.id === active}
                onMouseDown={(event) => event.preventDefault()}
                onClick={onPick}
                className={cn('flex min-h-9 items-center gap-2 rounded-lg px-2 py-1.5 text-body transition-colors duration-200 ease-in-out hover:bg-muted', item.id === active && 'bg-muted')}
              >
                <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {item.hint ? <span className="shrink-0 truncate text-label text-muted-foreground">{item.hint}</span> : null}
              </Link>
            ))}
          </div>
        );
      })}
    </div>
  );
}
