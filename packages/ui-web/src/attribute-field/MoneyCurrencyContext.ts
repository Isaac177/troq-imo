import { createContext, useContext } from 'react';
import type { PriceCurrency } from '@mungini/types';

export const MoneyCurrencyContext = createContext<PriceCurrency>('CDF');

export const useMoneyCurrency = (): PriceCurrency => useContext(MoneyCurrencyContext);
