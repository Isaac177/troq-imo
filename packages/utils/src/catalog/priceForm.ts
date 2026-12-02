import type { CategoryRules, ListingPrice, PriceFormValue, PriceModel, PricePeriod } from '@mungini/types';
import { priceNeedsAmount, priceNeedsMax } from './validateListing';

export const EMPTY_PRICE_FORM: PriceFormValue = { model: '', cdf: '', maxCdf: '', period: '', unit: '' };

const MODELS_WITH_PERIOD: PriceModel[] = ['FIXED', 'NEGOTIABLE', 'FROM', 'RANGE'];

export const priceUsesPeriod = (model: PriceModel | ''): boolean => model !== '' && MODELS_WITH_PERIOD.includes(model);

const amountOf = (text: string): number | null => {
  if (text === '') return null;
  const parsed = Number(text);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : null;
};

const textOf = (value: number | null): string => (value === null ? '' : `${value}`);

export const priceFormFromPrice = (price: ListingPrice | null): PriceFormValue =>
  price === null
    ? EMPTY_PRICE_FORM
    : { model: price.model, cdf: textOf(price.cdf), maxCdf: textOf(price.maxCdf), period: price.period ?? '', unit: price.unit ?? '' };

export const priceFromForm = (form: PriceFormValue): ListingPrice | null => {
  if (form.model === '') return null;
  return {
    model: form.model,
    cdf: priceNeedsAmount(form.model) ? amountOf(form.cdf) : null,
    maxCdf: priceNeedsMax(form.model) ? amountOf(form.maxCdf) : null,
    period: priceUsesPeriod(form.model) && form.period !== '' ? form.period : null,
    unit: form.period === 'PER_UNIT' && form.unit !== '' ? form.unit : null,
  };
};

export const defaultPeriod = (rules: CategoryRules | null, current: PricePeriod | ''): PricePeriod | '' => {
  if (rules === null) return current;
  if (current !== '' && rules.pricePeriods.includes(current)) return current;
  return rules.pricePeriods[0] ?? '';
};

export const changePriceModel = (form: PriceFormValue, model: PriceModel, rules: CategoryRules | null): PriceFormValue => {
  const usesPeriod = priceUsesPeriod(model);
  const period = usesPeriod ? defaultPeriod(rules, form.period) : '';
  return {
    model,
    cdf: priceNeedsAmount(model) ? form.cdf : '',
    maxCdf: priceNeedsMax(model) ? form.maxCdf : '',
    period,
    unit: period === 'PER_UNIT' ? form.unit : '',
  };
};

export const changePricePeriod = (form: PriceFormValue, period: PricePeriod): PriceFormValue => ({ ...form, period, unit: period === 'PER_UNIT' ? form.unit : '' });
