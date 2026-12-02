import { useMemo } from 'react';
import type { PriceModel, PricePeriod } from '@mungini/types';
import { useCatalogCopy } from '../copy/useCatalogCopy';
import type { PickerOption } from './attributeFieldTypes';

export const usePriceModelFieldOptions = (models: PriceModel[], periods: PricePeriod[]) => {
  const copy = useCatalogCopy();
  const modelOptions = useMemo<PickerOption[]>(() => models.map((model) => ({ value: model, label: copy.price.models[model] ?? model })), [models, copy]);
  const periodOptions = useMemo<PickerOption[]>(() => periods.map((period) => ({ value: period, label: copy.price.periods[period] ?? period })), [periods, copy]);
  return { copy, modelOptions, periodOptions };
};
