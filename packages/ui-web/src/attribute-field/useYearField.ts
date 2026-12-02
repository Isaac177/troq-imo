import { useCallback, type ChangeEvent } from 'react';

type Options = {
  value: number | null;
  onChange: (value: number | null) => void;
};

export const useYearField = ({ value, onChange }: Options) => {
  const change = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const digits = event.target.value.replace(/\D/g, '').slice(0, 4);
      onChange(digits === '' ? null : Number(digits));
    },
    [onChange],
  );
  return { text: value === null ? '' : `${value}`, change };
};
