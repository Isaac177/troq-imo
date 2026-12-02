import { useCallback, useEffect, useState } from 'react';
import { formatIsoDay, parseDisplayDay } from '@mungini/utils';

type Options = {
  value: string | null;
  onChange: (value: string | null) => void;
};

const mask = (digits: string): string => {
  const day = digits.slice(0, 2);
  const month = digits.slice(2, 4);
  const year = digits.slice(4, 8);
  return [day, month, year].filter((part) => part !== '').join('/');
};

export const useDateTextField = ({ value, onChange }: Options) => {
  const [text, setText] = useState(value === null ? '' : formatIsoDay(value));

  useEffect(() => {
    const parsed = text.length === 10 ? parseDisplayDay(text) : null;
    if (parsed !== value) setText(value === null ? '' : formatIsoDay(value));
  }, [value]);

  const change = useCallback(
    (input: string) => {
      const next = mask(input.replace(/\D/g, '').slice(0, 8));
      setText(next);
      onChange(next.length === 10 ? parseDisplayDay(next) : null);
    },
    [onChange],
  );
  return { text, change };
};
