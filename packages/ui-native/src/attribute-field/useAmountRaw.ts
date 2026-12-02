import { useCallback, useEffect, useState } from 'react';

const parse = (raw: string): number | null => {
  if (raw === '') return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
};

const textOf = (value: number | null | undefined): string => (value === null || value === undefined ? '' : `${value}`);

export const useAmountRaw = (value: number | null | undefined, onValue: (value: number | null) => void) => {
  const [raw, setRaw] = useState(textOf(value));

  useEffect(() => {
    if (parse(raw) !== (value ?? null)) setRaw(textOf(value));
  }, [value]);

  const change = useCallback(
    (next: string) => {
      setRaw(next);
      onValue(parse(next));
    },
    [onValue],
  );
  return { raw, change };
};
