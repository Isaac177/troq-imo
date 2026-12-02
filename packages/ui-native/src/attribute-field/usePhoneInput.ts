import { useEffect, useMemo, useRef, useState } from 'react';
import { PHONE_COUNTRIES, countryFromDigits, digitsOf, findCountry, flagOf, nationalOf, toE164 } from '@mungini/utils';
import type { PickerOption } from './attributeFieldTypes';

type Options = {
  value: string;
  onChange: (value: string) => void;
  fallbackCountry?: string;
  detectCountry?: () => Promise<string | null>;
};

export const usePhoneInput = ({ value, onChange, fallbackCountry = 'CD', detectCountry }: Options) => {
  const inferred = countryFromDigits(digitsOf(value));
  const [selected, setSelected] = useState<string | null>(null);
  const interacted = useRef(false);
  const country = selected !== null && (inferred === null || findCountry(selected).dial === inferred.dial) ? findCountry(selected) : (inferred ?? findCountry(fallbackCountry));

  useEffect(() => {
    if (value !== '' || detectCountry === undefined) return;
    let cancelled = false;
    void detectCountry()
      .then((code) => {
        if (!cancelled && !interacted.current && code) setSelected(code);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const options = useMemo<PickerOption[]>(() => PHONE_COUNTRIES.map((entry) => ({ value: entry.code, label: `${flagOf(entry.code)} +${entry.dial}` })), []);
  const national = inferred === null ? digitsOf(value) : nationalOf(country, value);

  return {
    options,
    countryCode: country.code,
    countryLabel: `${flagOf(country.code)} +${country.dial}`,
    national,
    changeText: (text: string) => {
      interacted.current = true;
      const digits = digitsOf(text);
      onChange(digits === '' ? '' : toE164(`${country.dial}${digits}`));
    },
    selectCountry: (code: string) => {
      interacted.current = true;
      setSelected(code);
      const next = findCountry(code);
      onChange(national === '' ? '' : toE164(`${next.dial}${national}`));
    },
  };
};
