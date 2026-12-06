import { useCallback, useEffect, useMemo, useState } from 'react';
import { CDF_CODE, cdfToMinor, formatCharge } from '@mungini/utils';
import type { FetchRates, PublicRate } from './types';

type Options = { fetchRates: FetchRates; language: string };

export const usePayCurrency = ({ fetchRates, language }: Options) => {
  const [rates, setRates] = useState<PublicRate[]>([]);
  const [picked, setPicked] = useState(CDF_CODE);

  useEffect(() => {
    let active = true;
    void fetchRates().then((items) => {
      if (active) setRates(items);
    }).catch(() => {
      if (active) setRates([]);
    });
    return () => {
      active = false;
    };
  }, [fetchRates]);

  const options = useMemo(() => [CDF_CODE, ...rates.map((rate) => rate.currency)], [rates]);
  const currency = options.includes(picked) ? picked : CDF_CODE;
  const rate = rates.find((item) => item.currency === currency) ?? null;

  const charge = useCallback(
    (cdf: number) => {
      if (!rate) return { currency: CDF_CODE, minor: cdf };
      return { currency: rate.currency, minor: cdfToMinor(cdf, rate.cdfPerUnit) };
    },
    [rate],
  );

  const format = useCallback(
    (cdf: number | null | undefined) => {
      if (cdf === null || cdf === undefined) return '';
      const quoted = charge(cdf);
      return formatCharge(quoted.minor, quoted.currency, language);
    },
    [charge, language],
  );

  const toUnits = useCallback((cdf: number) => (rate ? cdfToMinor(cdf, rate.cdfPerUnit) / 100 : cdf), [rate]);

  const toCdf = useCallback((units: number) => (rate ? Math.floor(units * rate.cdfPerUnit + 1e-9) : units), [rate]);

  return { currency, setCurrency: setPicked, options, rate, rates, charge, format, toUnits, toCdf, multi: options.length > 1 };
};
