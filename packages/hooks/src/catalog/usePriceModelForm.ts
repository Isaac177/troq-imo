import { useCallback, useMemo, useState } from 'react';
import type { CategoryRules, ListingPrice, PriceFormValue, PriceModel, PricePeriod, ValidationViolation } from '@mungini/types';
import {
  changePriceModel,
  changePricePeriod,
  priceFormFromPrice,
  priceFromForm,
  priceNeedsAmount,
  priceNeedsMax,
  priceRequiresAmount,
  priceUsesPeriod,
  validatePrice,
} from '@mungini/utils';

type Options = {
  rules: CategoryRules | null;
  initial?: ListingPrice | null;
  onChange?: (price: ListingPrice | null) => void;
};

export const usePriceModelForm = ({ rules, initial = null, onChange }: Options) => {
  const [form, setForm] = useState<PriceFormValue>(() => priceFormFromPrice(initial));

  const update = useCallback(
    (next: PriceFormValue) => {
      setForm(next);
      onChange?.(priceFromForm(next));
    },
    [onChange],
  );

  const price = useMemo(() => priceFromForm(form), [form]);
  const violations = useMemo<ValidationViolation[]>(() => (price !== null && rules !== null ? validatePrice(price, rules) : []), [price, rules]);
  const model = form.model;

  return {
    form,
    price,
    violations,
    allowedModels: rules?.priceModels ?? [],
    allowedPeriods: rules?.pricePeriods ?? [],
    showAmount: model !== '' && priceNeedsAmount(model),
    amountRequired: model !== '' && priceRequiresAmount(model),
    showMax: model !== '' && priceNeedsMax(model),
    showPeriod: priceUsesPeriod(model) && (rules?.pricePeriods.length ?? 0) > 1,
    showUnit: form.period === 'PER_UNIT',
    setModel: (next: PriceModel) => update(changePriceModel(form, next, rules)),
    setCdf: (cdf: string) => update({ ...form, cdf }),
    setMaxCdf: (maxCdf: string) => update({ ...form, maxCdf }),
    setPeriod: (period: PricePeriod) => update(changePricePeriod(form, period)),
    setUnit: (unit: string) => update({ ...form, unit }),
    reset: (next: ListingPrice | null = null) => update(priceFormFromPrice(next)),
  };
};
