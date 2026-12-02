import type { AttributeDefinition, FilterControls } from '@mungini/types';
import { CDF_CODE, rangeParams } from '@mungini/utils';
import { useCatalogCopy } from '../copy/useCatalogCopy';

export const useRangeFilter = (definition: AttributeDefinition, controls: FilterControls) => {
  const copy = useCatalogCopy();
  const params = rangeParams(definition.key);
  const unit = definition.valueType === 'MONEY_CDF' ? CDF_CODE : definition.unit === null ? '' : (copy.units[definition.unit] ?? definition.unit);
  return {
    copy,
    unit,
    min: controls.valueOf(params.min),
    max: controls.valueOf(params.max),
    setMin: (value: string) => controls.setSingle(params.min, value),
    setMax: (value: string) => controls.setSingle(params.max, value),
    fractionDigits: definition.valueType === 'DECIMAL' ? 2 : 0,
  };
};
