import type { ListingPrice } from '@mungini/types';
import { formatCdf, formatUsd } from '../money';
import { formatNumber } from '../number';
import { translateOr, type Translate } from './translate';

type PriceFormatOptions = {
  locale: string;
  translate: Translate;
  showPeriod?: boolean;
};

const isUsd = (price: ListingPrice): boolean => (price.usd ?? null) !== null || (price.maxUsd ?? null) !== null;

const amountText = (value: number | null | undefined, locale: string, usd: boolean): string => {
  if (value === null || value === undefined) return '';
  return usd ? formatUsd(value, locale) : formatCdf(value, locale, 0);
};

const periodSuffix = (price: ListingPrice, translate: Translate): string => {
  if (price.period === null || price.period === 'ONE_TIME') return '';
  if (price.period === 'PER_UNIT') {
    if (price.unit === null || price.unit === '') return '';
    return translate('periodSuffix.PER_UNIT', { unit: translateOr(translate, `units.${price.unit}`, price.unit) });
  }
  return translate(`periodSuffix.${price.period}`);
};

const withSuffix = (text: string, suffix: string): string => (suffix === '' ? text : `${text} ${suffix}`);

export const formatPrice = (price: ListingPrice, { locale, translate, showPeriod = true }: PriceFormatOptions): string => {
  const suffix = showPeriod ? periodSuffix(price, translate) : '';
  const usd = isUsd(price);
  const base = usd ? (price.usd ?? null) : price.cdf;
  const amount = amountText(base, locale, usd);
  if (price.model === 'ON_REQUEST') return translate('display.onRequest');
  if (price.model === 'FREE') return translate('display.free');
  if (price.model === 'EXCHANGE') return translate('display.exchange');
  if (amount === '' && price.model === 'NEGOTIABLE') return translate('display.negotiableOnly');
  if (amount === '') return '';
  if (price.model === 'FIXED') return withSuffix(amount, suffix);
  if (price.model === 'NEGOTIABLE') return withSuffix(translate('display.negotiable', { price: amount }), suffix);
  if (price.model === 'FROM') return withSuffix(translate('display.from', { price: amount }), suffix);
  const max = amountText(usd ? price.maxUsd : price.maxCdf, locale, usd);
  if (max === '') return withSuffix(translate('display.from', { price: amount }), suffix);
  return withSuffix(translate('display.range', { min: formatNumber(base, locale, usd && !Number.isInteger(base) ? 2 : 0), max }), suffix);
};
