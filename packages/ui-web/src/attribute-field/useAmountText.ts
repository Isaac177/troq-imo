import { useCallback, useEffect, useState } from 'react';
import { amountTextOf, parseAmountText } from './parseAmountText';

export const useAmountText = (value: number | null | undefined, onValue: (value: number | null) => void) => {
  const [text, setText] = useState(amountTextOf(value));

  useEffect(() => {
    if (parseAmountText(text) !== (value ?? null)) setText(amountTextOf(value));
  }, [value]);

  const change = useCallback(
    (next: string) => {
      setText(next);
      onValue(parseAmountText(next));
    },
    [onValue],
  );
  return { text, change };
};
