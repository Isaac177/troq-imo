import { useState } from 'react';
import type { CreditOffers } from '@/types/assistant/credits';

const digits = (text: string) => text.replace(/\D/g, '').replace(/^0+(?=\d)/, '');

export const useCreditConverter = (offers: CreditOffers | null) => {
  const [creditsText, setCreditsText] = useState('');
  const [amountText, setAmountText] = useState('');
  const price = offers?.cdfPerCredit ?? 0;
  const min = offers?.minCredits ?? 0;
  const max = offers?.maxCredits ?? 0;
  const credits = Number(creditsText || 0);
  const total = credits * price;
  const typedAmount = Number(amountText || 0);

  const setCredits = (value: number) => {
    setCreditsText(value > 0 ? String(value) : '');
    setAmountText(value > 0 ? String(value * price) : '');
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
      setAmountText(clean ? String(Number(clean) * price) : '');
    },
    changeAmount: (text: string) => {
      const clean = digits(text);
      setAmountText(clean);
      const whole = price > 0 ? Math.floor(Number(clean || 0) / price) : 0;
      setCreditsText(whole > 0 ? String(whole) : '');
    },
    roundedDown: typedAmount > 0 && price > 0 && typedAmount !== total,
  };
};

export type CreditConverterView = ReturnType<typeof useCreditConverter>;
