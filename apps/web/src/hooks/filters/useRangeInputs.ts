import { useEffect, useState } from 'react';
import { useDebouncedValue, useFormatNumber } from '@mungini/ui-web';
import type { FacetRange } from '@/types/filters/filters';
import { useFilterParams } from '@/hooks/filters/useFilterParams';

const DELAY = 600;

export const useRangeInputs = (minParam: string, maxParam: string, range: FacetRange, plain: boolean) => {
  const params = useFilterParams();
  const format = useFormatNumber();
  const urlMin = params.read(minParam);
  const urlMax = params.read(maxParam);
  const [min, setMin] = useState(urlMin);
  const [max, setMax] = useState(urlMax);
  const debouncedMin = useDebouncedValue(min, DELAY);
  const debouncedMax = useDebouncedValue(max, DELAY);

  useEffect(() => {
    setMin(urlMin);
    setMax(urlMax);
  }, [urlMin, urlMax]);

  useEffect(() => {
    if (debouncedMin !== urlMin || debouncedMax !== urlMax) params.setRange(minParam, maxParam, debouncedMin, debouncedMax);
  }, [debouncedMin, debouncedMax]);

  return {
    min,
    max,
    setMin,
    setMax,
    placeholderMin: range.min != null ? (plain ? String(Math.floor(range.min)) : format(Math.floor(range.min))) : '',
    placeholderMax: range.max != null ? (plain ? String(Math.ceil(range.max)) : format(Math.ceil(range.max))) : '',
  };
};
