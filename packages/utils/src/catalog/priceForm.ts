import type { PriceCurrency, CategoryRules, ListingPrice, PriceFormValue, PriceModel, PricePeriod } from '@mungini/types';
import { priceNeedsAmount, priceNeedsMax } from './validateListing';

export const EMPTY_PRICE_FORM: PriceFormValue = { model: '', currency: 'CDF', cdf: '', maxCdf: '', period: '', unit: '' };

const MODELS_WITH_PERIOD: PriceModel[] = ['FIXED', 'NEGOTIABLE', 'FROM', 'RANGE'];

export const priceUsesPeriod = (model: PriceModel | ''): boolean => model !== '' && MODELS_WITH_PERIOD.includes(model);

const amountOf = (text: string, currency: PriceCurrency): number | null => {
  if (text === '') return null;
  const parsed = Number(text.replace(',', '.'));
  if (!Number.isFinite(parsed)) return null;
  return currency === 'USD' ? Math.round(parsed * 100) / 100 : Math.trunc(parsed);
};

const textOf = (value: number | null): string => (value === null ? '' : `${value}`);

export const priceFormFromPrice = (price: ListingPrice | null): PriceFormValue => {
  if (price === null) return EMPTY_PRICE_FORM;
  const usd = (price.usd ?? null) !== null || (price.maxUsd ?? null) !== null;
  return {
    model: price.model,
    currency: usd ? 'USD' : 'CDF',
    cdf: textOf(usd ? (price.usd ?? null) : price.cdf),
    maxCdf: textOf(usd ? (price.maxUsd ?? null) : price.maxCdf),
    period: price.period ?? '',
    unit: price.unit ?? '',
  };
};

export const priceFromForm = (form: PriceFormValue): ListingPrice | null => {
  if (form.model === '') return null;
  const amount = priceNeedsAmount(form.model) ? amountOf(form.cdf, form.currency) : null;
  const max = priceNeedsMax(form.model) ? amountOf(form.maxCdf, form.currency) : null;
  const usd = form.currency === 'USD';
  return {
    model: form.model,
    cdf: usd ? null : amount,
    maxCdf: usd ? null : max,
    usd: usd ? amount : null,
    maxUsd: usd ? max : null,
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
    currency: form.currency,
    cdf: priceNeedsAmount(model) ? form.cdf : '',
    maxCdf: priceNeedsMax(model) ? form.maxCdf : '',
    period,
    unit: period === 'PER_UNIT' ? form.unit : '',
  };
};

export const changePricePeriod = (form: PriceFormValue, period: PricePeriod): PriceFormValue => ({ ...form, period, unit: period === 'PER_UNIT' ? form.unit : '' });

export const changePriceCurrency = (form: PriceFormValue, currency: PriceCurrency): PriceFormValue => ({ ...form, currency });
