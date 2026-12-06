import { useCallback, useRef } from 'react';
import type { AttributeDefinition, RangeValue } from '@mungini/types';
import { useAmountText } from './useAmountText';
import { useMoneyCurrency } from './MoneyCurrencyContext';
import { useCatalogCopy } from './useCatalogCopy';

type Options = {
  definition: AttributeDefinition;
  value: RangeValue | null;
  onChange: (value: RangeValue | null) => void;
};

export const useRangeField = ({ definition, value, onChange }: Options) => {
  const copy = useCatalogCopy();
  const currency = useMoneyCurrency();
  const latest = useRef<RangeValue>({ min: value?.min ?? null, max: value?.max ?? null });
  latest.current = { min: value?.min ?? null, max: value?.max ?? null };
  const emit = useCallback(
    (next: RangeValue) => {
      latest.current = next;
      onChange(next.min === null && next.max === null ? null : next);
    },
    [onChange],
  );
  const min = useAmountText(value?.min ?? null, useCallback((next: number | null) => emit({ min: next, max: latest.current.max }), [emit]));
  const max = useAmountText(value?.max ?? null, useCallback((next: number | null) => emit({ min: latest.current.min, max: next }), [emit]));
  const unit = definition.valueType === 'RANGE_MONEY_CDF' ? currency : definition.unit === null ? '' : (copy.units[definition.unit] ?? definition.unit);
  return { min: min.text, max: max.text, setMin: min.change, setMax: max.change, unit };
};
