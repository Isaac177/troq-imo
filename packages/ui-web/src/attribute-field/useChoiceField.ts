import { useCallback, useMemo } from 'react';
import type { OptionItem } from '@mungini/types';
import type { SelectOption } from '../form/selectOption';
import { useCatalogCopy } from './useCatalogCopy';

const CLEAR_VALUE = '__clear__';

type Options = {
  options: OptionItem[];
  value: string | null;
  clearable: boolean;
  onChange: (value: string | null) => void;
};

export const useChoiceField = ({ options, value, clearable, onChange }: Options) => {
  const copy = useCatalogCopy();
  const selectOptions = useMemo<SelectOption[]>(() => {
    const items = options.map((option) => ({ value: option.code, label: option.label }));
    return clearable && value !== null ? [{ value: CLEAR_VALUE, label: copy.clear }, ...items] : items;
  }, [options, clearable, value, copy.clear]);
  const select = useCallback((next: string) => onChange(next === CLEAR_VALUE ? null : next), [onChange]);
  return { selectOptions, select, current: value ?? '', copy };
};
