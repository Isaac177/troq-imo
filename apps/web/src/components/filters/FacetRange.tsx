'use client';

import { AmountInput, cn } from '@mungini/ui-web';
import { useRangeInputs } from '@/hooks/filters/useRangeInputs';
import type { FacetRange as FacetRangeData } from '@/types/filters/filters';

type Props = { minParam: string; maxParam: string; unit: string; plain: boolean; range: FacetRangeData; minLabel: string; maxLabel: string };

export default function FacetRange({ minParam, maxParam, unit, plain, range, minLabel, maxLabel }: Props) {
  const view = useRangeInputs(minParam, maxParam, range, plain);

  return (
    <div className="flex flex-col gap-2">
      <div className={cn('grid gap-2', view.stacked ? 'grid-cols-1' : 'grid-cols-2')}>
        <AmountInput plain={plain} value={view.min} onValueChange={view.setMin} unit={unit} placeholder={view.placeholderMin} ariaLabel={minLabel} />
        <AmountInput plain={plain} value={view.max} onValueChange={view.setMax} unit={unit} placeholder={view.placeholderMax} ariaLabel={maxLabel} />
      </div>
      {view.bars.length > 0 ? (
        <div aria-hidden="true" className="flex h-10 items-end gap-0.5">
          {view.bars.map((bar) => (
            <span key={bar.key} style={{ height: `${bar.height}%` }} className={cn('flex-1 rounded-sm transition-colors duration-200 ease-in-out', bar.inside ? 'bg-primary/70' : 'bg-muted')} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
