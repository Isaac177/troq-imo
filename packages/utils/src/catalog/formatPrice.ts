import type { ListingPrice } from '@mungini/types';
import { formatCdf } from '../money';
import { formatNumber } from '../number';
import { translateOr, type Translate } from './translate';

type PriceFormatOptions = {
  locale: string;
  translate: Translate;
  showPeriod?: boolean;
};

const amountText = (value: number | null, locale: string): string => (value === null ? '' : formatCdf(value, locale, 0));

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
  const amount = amountText(price.cdf, locale);
  if (price.model === 'ON_REQUEST') return translate('display.onRequest');
  if (price.model === 'FREE') return translate('display.free');
  if (price.model === 'EXCHANGE') return translate('display.exchange');
  if (amount === '' && price.model === 'NEGOTIABLE') return translate('display.negotiableOnly');
  if (amount === '') return '';
  if (price.model === 'FIXED') return withSuffix(amount, suffix);
  if (price.model === 'NEGOTIABLE') return withSuffix(translate('display.negotiable', { price: amount }), suffix);
  if (price.model === 'FROM') return withSuffix(translate('display.from', { price: amount }), suffix);
  const max = amountText(price.maxCdf, locale);
  if (max === '') return withSuffix(translate('display.from', { price: amount }), suffix);
  return withSuffix(translate('display.range', { min: formatNumber(price.cdf, locale, 0), max }), suffix);
};
