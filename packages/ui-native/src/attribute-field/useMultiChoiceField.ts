import { useCallback } from 'react';

type Options = {
  value: string[];
  onChange: (value: string[]) => void;
};

export const useMultiChoiceField = ({ value, onChange }: Options) => {
  const toggle = useCallback(
    (code: string) => onChange(value.includes(code) ? value.filter((entry) => entry !== code) : [...value, code]),
    [value, onChange],
  );
  return { toggle, isSelected: (code: string) => value.includes(code) };
};
