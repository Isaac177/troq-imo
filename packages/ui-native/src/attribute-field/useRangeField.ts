import { useCallback, useRef } from 'react';
import type { AttributeDefinition, RangeValue } from '@mungini/types';
import { useMoneyCurrency } from './MoneyCurrencyContext';
import { useCatalogCopy } from '../copy/useCatalogCopy';
import { useAmountRaw } from './useAmountRaw';

type Options = {
  definition: AttributeDefinition;
  value: RangeValue | null;
  onChange: (value: RangeValue | null) => void;
};

export const useRangeField = ({ definition, value, onChange }: Options) => {
  const copy = useCatalogCopy();
  const latest = useRef<RangeValue>({ min: value?.min ?? null, max: value?.max ?? null });
  latest.current = { min: value?.min ?? null, max: value?.max ?? null };
  const emit = useCallback(
    (next: RangeValue) => {
      latest.current = next;
      onChange(next.min === null && next.max === null ? null : next);
    },
    [onChange],
  );
  const min = useAmountRaw(value?.min ?? null, useCallback((next: number | null) => emit({ min: next, max: latest.current.max }), [emit]));
  const max = useAmountRaw(value?.max ?? null, useCallback((next: number | null) => emit({ min: latest.current.min, max: next }), [emit]));
  const currency = useMoneyCurrency();
  const money = definition.valueType === 'RANGE_MONEY_CDF';
  const unit = money ? currency : definition.unit === null ? '' : (copy.units[definition.unit] ?? definition.unit);
  return { copy, unit, min: min.raw, max: max.raw, setMin: min.change, setMax: max.change };
};
