import { useCallback } from 'react';
import { usePayCurrency } from '@mungini/hooks';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { fetchPublicRates } from '@/services/currency/currency.api';

export const usePayCurrencySelect = () => {
  const { client } = useSession();
  const { t, i18n } = useTranslation('owner');
  const translate = t as unknown as (key: string) => string;
  const fetchRates = useCallback(() => fetchPublicRates(client), [client]);
  const pay = usePayCurrency({ fetchRates, language: i18n.language });
  return {
    ...pay,
    label: translate('payIn'),
    hint: translate('payInHint'),
    selectOptions: pay.options.map((value) => ({ value, label: value })),
  };
};

export type PayCurrencyView = ReturnType<typeof usePayCurrencySelect>;
