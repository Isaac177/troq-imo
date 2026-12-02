import { useMemo } from 'react';
import { displayAmount, normalizeAmountText, separatorsOf } from '@mungini/utils';
import { useCatalogCopy } from '../copy/useCatalogCopy';

type Options = {
  raw: string;
  onRaw: (raw: string) => void;
  fractionDigits: number;
};

export const useGroupedAmount = ({ raw, onRaw, fractionDigits }: Options) => {
  const { locale } = useCatalogCopy();
  const separators = useMemo(() => separatorsOf(locale), [locale]);
  return {
    display: displayAmount(raw, separators),
    change: (text: string) => onRaw(normalizeAmountText(text, separators, fractionDigits)),
    keyboardType: fractionDigits > 0 ? ('decimal-pad' as const) : ('number-pad' as const),
  };
};
