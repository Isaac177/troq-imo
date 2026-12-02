'use client';

import { AmountInput } from '@mungini/ui-web';
import { useRangeInputs } from '@/hooks/filters/useRangeInputs';
import type { FacetRange as FacetRangeData } from '@/types/filters/filters';

type Props = { minParam: string; maxParam: string; unit: string; range: FacetRangeData; minLabel: string; maxLabel: string };

export default function FacetRange({ minParam, maxParam, unit, range, minLabel, maxLabel }: Props) {
  const view = useRangeInputs(minParam, maxParam, range);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2">
        <AmountInput value={view.min} onValueChange={view.setMin} unit={unit} placeholder={view.placeholderMin} ariaLabel={minLabel} />
        <AmountInput value={view.max} onValueChange={view.setMax} unit={unit} placeholder={view.placeholderMax} ariaLabel={maxLabel} />
      </div>
    </div>
  );
}
