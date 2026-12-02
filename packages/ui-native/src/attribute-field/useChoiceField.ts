import { useMemo } from 'react';
import type { OptionItem } from '@mungini/types';
import { useCatalogCopy } from '../copy/useCatalogCopy';
import type { PickerOption } from './attributeFieldTypes';

const CLEAR_VALUE = '__clear__';

type Options = {
  options: OptionItem[];
  value: string | null;
  clearable: boolean;
  onChange: (value: string | null) => void;
};

export const useChoiceField = ({ options, value, clearable, onChange }: Options) => {
  const copy = useCatalogCopy();
  const pickerOptions = useMemo<PickerOption[]>(() => {
    const items = options.map((option) => ({ value: option.code, label: option.label }));
    return clearable && value !== null ? [{ value: CLEAR_VALUE, label: copy.clear }, ...items] : items;
  }, [options, clearable, value, copy.clear]);
  return { copy, pickerOptions, current: value ?? '', select: (next: string) => onChange(next === CLEAR_VALUE ? null : next) };
};
