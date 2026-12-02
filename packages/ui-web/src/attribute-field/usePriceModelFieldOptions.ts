import { useMemo } from 'react';
import type { PriceModel, PricePeriod } from '@mungini/types';
import type { SelectOption } from '../form/selectOption';
import { useCatalogCopy } from './useCatalogCopy';

export const usePriceModelFieldOptions = (models: PriceModel[], periods: PricePeriod[]) => {
  const copy = useCatalogCopy();
  const modelOptions = useMemo<SelectOption[]>(() => models.map((model) => ({ value: model, label: copy.price.models[model] ?? model })), [models, copy]);
  const periodOptions = useMemo<SelectOption[]>(() => periods.map((period) => ({ value: period, label: copy.price.periods[period] ?? period })), [periods, copy]);
  return { copy, modelOptions, periodOptions };
};
