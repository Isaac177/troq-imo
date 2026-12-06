'use client';

import { Select } from '@mungini/ui-web';
import { useCurrencySelect } from '@/hooks/filters/useCurrencySelect';

export default function CurrencySelect() {
  const view = useCurrencySelect();

  return (
    <div className="w-[88px]">
      <Select options={view.options} value={view.value} onValueChange={view.change} ariaLabel={view.label} />
    </div>
  );
}
