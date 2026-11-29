import { formatNumber, GROUP_SEPARATOR } from './number';

export const CDF_CODE = 'CDF';

export const formatCdf = (amount: string | number | null | undefined, locale: string, fractionDigits = 2): string => {
  const text = formatNumber(amount, locale, fractionDigits);
  return text === '' ? '' : `${text}${GROUP_SEPARATOR}${CDF_CODE}`;
};
