import { useMemo } from 'react';
import type { FilterControls, OptionItem } from '@mungini/types';
import { useCatalogCopy } from '../copy/useCatalogCopy';
import type { PickerOption } from './attributeFieldTypes';

const CHIP_LIMIT = 6;
const ANY_VALUE = '__any__';

export const useEqualsFilter = (param: string, options: OptionItem[], controls: FilterControls) => {
  const copy = useCatalogCopy();
  const current = controls.valueOf(param);
  const pickerOptions = useMemo<PickerOption[]>(() => [{ value: ANY_VALUE, label: copy.any }, ...options.map((option) => ({ value: option.code, label: option.label }))], [options, copy.any]);
  return {
    copy,
    current,
    asChips: options.length <= CHIP_LIMIT,
    pickerOptions,
    pickerValue: current === '' ? ANY_VALUE : current,
    choose: (code: string) => controls.setSingle(param, code === ANY_VALUE || code === current ? null : code),
  };
};
