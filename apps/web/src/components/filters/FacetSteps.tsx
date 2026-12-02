'use client';

import { cn } from '@mungini/ui-web';
import { useFacetSteps } from '@/hooks/filters/useFacetSteps';

type Props = { minParam: string; maxParam: string; steps: number[] };

export default function FacetSteps({ minParam, maxParam, steps }: Props) {
  const view = useFacetSteps(minParam, maxParam, steps);

  return (
    <div className="flex flex-wrap gap-1.5">
      {view.options.map((option) => (
        <button
          key={option.value || 'any'}
          type="button"
          aria-pressed={option.selected}
          onClick={() => view.choose(option.value)}
          className={cn(
            'h-8 min-w-9 rounded-full border px-3 text-body transition-colors duration-200 ease-in-out',
            option.selected
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border hover:bg-accent',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
