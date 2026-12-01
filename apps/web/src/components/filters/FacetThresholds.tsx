'use client';

import { Num, cn } from '@mungini/ui-web';
import { useFilterParams } from '@/hooks/filters/useFilterParams';
import type { FilterThreshold } from '@/types/filters/filters';

type Props = { param: string; options: FilterThreshold[] };

export default function FacetThresholds({ param, options }: Props) {
  const params = useFilterParams();

  return (
    <div className="flex flex-wrap gap-1.5">
      {options
        .filter((option) => option.count > 0 || option.selected)
        .map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.selected}
            onClick={() => params.setValue(param, option.selected ? null : String(option.value))}
            className={cn(
              'flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-body transition-colors duration-200 ease-in-out',
              option.selected ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground hover:bg-accent',
            )}
          >
            {option.label}
            <span className={cn('text-label tabular-nums', option.selected ? 'text-primary-foreground/80' : 'text-muted-foreground')}>
              <Num value={option.count} />
            </span>
          </button>
        ))}
    </div>
  );
}
