import { Building2, ChevronRight, Loader2, MapPin, MapPinned } from 'lucide-react';
import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';

type Props = {
  depth: number;
  level: string;
  name: string;
  subtitle: string;
  mobileSubtitle: string;
  expandable: boolean;
  expanded: boolean;
  loading: boolean;
  onToggle: () => void;
  toggleLabel: string;
};

const icons = { CITY: Building2, COMMUNE: MapPinned, NEIGHBORHOOD: MapPin } as const;

export default function LocationNameCell({ depth, level, name, subtitle, mobileSubtitle, expandable, expanded, loading, onToggle, toggleLabel }: Props) {
  const Icon = icons[level as keyof typeof icons] ?? MapPin;
  return (
    <div className="flex min-w-0 items-center gap-2" style={{ paddingInlineStart: depth * 20 }}>
      {expandable ? (
        <button
          type="button"
          aria-label={`${toggleLabel} ${name}`}
          title={toggleLabel}
          aria-expanded={expanded}
          onClick={(event) => {
            event.stopPropagation();
            onToggle();
          }}
          className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors duration-200 ease-in-out hover:bg-muted hover:text-foreground"
        >
          {loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <ChevronRight className={cn('size-4 transition-transform duration-200 ease-in-out', expanded && 'rotate-90')} aria-hidden="true" />}
        </button>
      ) : (
        <span className="size-6 shrink-0" aria-hidden="true" />
      )}
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className={cn(textTones.identity, 'truncate', depth === 0 ? 'font-semibold' : 'font-medium')}>{name}</p>
        <p className="hidden truncate text-label text-muted-foreground sm:block">{subtitle}</p>
        <p className="truncate text-label text-muted-foreground sm:hidden">{mobileSubtitle}</p>
      </div>
    </div>
  );
}
