import type { AttributeDefinition } from '@mungini/types';
import { useMoneyCurrency } from './MoneyCurrencyContext';
import { useCatalogCopy } from '../copy/useCatalogCopy';
import { useAmountRaw } from './useAmountRaw';

const decimalsOf = (step: number | null): number => {
  if (step === null || Number.isInteger(step)) return 2;
  const [, fraction = ''] = `${step}`.split('.');
  return Math.max(1, fraction.length);
};

type Options = {
  definition: AttributeDefinition;
  value: number | null;
  onChange: (value: number | null) => void;
};

export const useNumberField = ({ definition, value, onChange }: Options) => {
  const copy = useCatalogCopy();
  const currency = useMoneyCurrency();
  const amount = useAmountRaw(value, onChange);
  const money = definition.valueType === 'MONEY_CDF';
  const unit = money ? currency : definition.unit === null ? '' : (copy.units[definition.unit] ?? definition.unit);
  return { raw: amount.raw, change: amount.change, fractionDigits: definition.valueType === 'DECIMAL' ? decimalsOf(definition.step) : money && currency === 'USD' ? 2 : 0, unit };
};
