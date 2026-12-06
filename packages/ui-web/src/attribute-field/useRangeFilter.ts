import type { ChangeEvent } from 'react';
import type { AttributeDefinition, FilterControls } from '@mungini/types';
import { rangeParams } from '@mungini/utils';
import { useMoneyCurrency } from './MoneyCurrencyContext';
import { useCatalogCopy } from './useCatalogCopy';

export const useRangeFilter = (definition: AttributeDefinition, controls: FilterControls) => {
  const copy = useCatalogCopy();
  const currency = useMoneyCurrency();
  const params = rangeParams(definition.key);
  const unit = definition.valueType === 'MONEY_CDF' ? currency : definition.unit === null ? '' : (copy.units[definition.unit] ?? definition.unit);
  return {
    copy,
    unit,
    plain: definition.valueType === 'YEAR',
    min: controls.valueOf(params.min),
    max: controls.valueOf(params.max),
    setMin: (value: string) => controls.setSingle(params.min, value),
    setMax: (value: string) => controls.setSingle(params.max, value),
    changeMinYear: (event: ChangeEvent<HTMLInputElement>) => controls.setSingle(params.min, event.target.value.replace(/\D/g, '')),
    changeMaxYear: (event: ChangeEvent<HTMLInputElement>) => controls.setSingle(params.max, event.target.value.replace(/\D/g, '')),
    fractionDigits: definition.valueType === 'DECIMAL' ? 2 : 0,
  };
};
