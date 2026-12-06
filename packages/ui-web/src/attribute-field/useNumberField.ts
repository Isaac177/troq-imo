import type { AttributeDefinition } from '@mungini/types';
import { useAmountText } from './useAmountText';
import { useMoneyCurrency } from './MoneyCurrencyContext';
import { useCatalogCopy } from './useCatalogCopy';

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
  const amount = useAmountText(value, onChange);
  const fractionDigits = definition.valueType === 'DECIMAL' ? decimalsOf(definition.step) : definition.valueType === 'MONEY_CDF' && currency === 'USD' ? 2 : 0;
  const unit = definition.valueType === 'MONEY_CDF' ? currency : definition.unit === null ? '' : (copy.units[definition.unit] ?? definition.unit);
  return { text: amount.text, change: amount.change, fractionDigits, unit };
};
