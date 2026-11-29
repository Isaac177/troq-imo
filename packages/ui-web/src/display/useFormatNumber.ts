import { formatNumber } from '@mungini/utils';
import { useUiCopy } from '../copy/useUiCopy';

export const useFormatNumber = () => {
  const { locale } = useUiCopy();
  return (value: string | number | null | undefined, fractionDigits?: number) => formatNumber(value, locale, fractionDigits);
};
