import { formatNumber, GROUP_SEPARATOR } from './number';

export const CDF_CODE = 'CDF';

export const USD_CODE = 'USD';

export const formatUsd = (amount: string | number | null | undefined, locale: string): string => {
  const numeric = typeof amount === 'number' ? amount : Number(amount);
  const digits = Number.isFinite(numeric) && Number.isInteger(numeric) ? 0 : 2;
  const text = formatNumber(amount, locale, digits);
  return text === '' ? '' : `${text}${GROUP_SEPARATOR}${USD_CODE}`;
};

type AmountSource = { cdf?: string | number | null; usd?: string | number | null };

export const formatListingAmount = (price: AmountSource, locale: string): string => {
  if (price.usd) return formatUsd(price.usd, locale);
  if (price.cdf) return formatCdf(price.cdf, locale, 0);
  return '';
};

export const formatCdf = (amount: string | number | null | undefined, locale: string, fractionDigits = 2): string => {
  const text = formatNumber(amount, locale, fractionDigits);
  return text === '' ? '' : `${text}${GROUP_SEPARATOR}${CDF_CODE}`;
};

const MINOR_PER_MAJOR = 100;

export const formatCharge = (minor: string | number | null | undefined, currency: string | null | undefined, locale: string): string => {
  const numeric = Number(minor);
  if (minor === null || minor === undefined || !Number.isFinite(numeric)) return '';
  if (currency && currency !== CDF_CODE) {
    const major = numeric / MINOR_PER_MAJOR;
    const text = formatNumber(major, locale, Number.isInteger(major) ? 0 : 2);
    return `${text}${GROUP_SEPARATOR}${currency}`;
  }
  return formatCdf(numeric, locale, 0);
};

export const cdfToMinor = (cdf: number, cdfPerUnit: number): number => Math.ceil(cdf / cdfPerUnit - 1e-9) * MINOR_PER_MAJOR;

export const minorToCdf = (minor: number, cdfPerUnit: number): number => Math.floor((minor * cdfPerUnit) / MINOR_PER_MAJOR + 1e-9);
