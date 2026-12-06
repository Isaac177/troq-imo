import { useEffect, useRef, useState } from 'react';
import type { CreditOffers } from '@/types/assistant/credits';

const digits = (text: string) => text.replace(/\D/g, '').replace(/^0+(?=\d)/, '');

type PayUnits = { currency: string; toUnits: (cdf: number) => number; toCdf: (units: number) => number };

export const useCreditConverter = (offers: CreditOffers | null, pay: PayUnits) => {
  const [creditsText, setCreditsText] = useState('');
  const [amountText, setAmountText] = useState('');
  const price = offers?.cdfPerCredit ?? 0;
  const min = offers?.minCredits ?? 0;
  const max = offers?.maxCredits ?? 0;
  const credits = Number(creditsText || 0);
  const total = credits * price;
  const typedAmount = Number(amountText || 0);
  const shown = (cdf: number) => (cdf > 0 ? String(pay.toUnits(cdf)) : '');
  const latest = useRef({ total, shown });
  latest.current = { total, shown };

  useEffect(() => {
    setAmountText(latest.current.shown(latest.current.total));
  }, [pay.currency, pay.toUnits]);

  const setCredits = (value: number) => {
    setCreditsText(value > 0 ? String(value) : '');
    setAmountText(shown(value * price));
  };

  return {
    creditsText, amountText, credits, total, price, min, max,
    typedAmount,
    tokens: credits * (offers?.tokensPerCredit ?? 0),
    inRange: credits >= min && credits <= max,
    pick: (value: number) => setCredits(value),
    changeCredits: (text: string) => {
      const clean = digits(text);
      setCreditsText(clean);
      setAmountText(shown(Number(clean || 0) * price));
    },
    changeAmount: (text: string) => {
      const clean = digits(text);
      setAmountText(clean);
      const whole = price > 0 ? Math.floor(pay.toCdf(Number(clean || 0)) / price) : 0;
      setCreditsText(whole > 0 ? String(whole) : '');
    },
    roundedDown: typedAmount > 0 && price > 0 && typedAmount !== pay.toUnits(total),
    unit: pay.currency,
  };
};

export type CreditConverterView = ReturnType<typeof useCreditConverter>;
