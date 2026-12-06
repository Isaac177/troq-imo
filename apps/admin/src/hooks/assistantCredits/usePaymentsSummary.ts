import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { createNumberFormat, formatCharge } from '@mungini/utils';
import { useAssistantCreditLabels } from '@/hooks/assistantCredits/useAssistantCreditLabels';
import { getPaymentsSummary } from '@/services/assistantCredits/payments.api';
import type { PaymentFilters, PaymentsSummary } from '@/types/assistantCredits/payments';

export const usePaymentsSummary = (filters: PaymentFilters, reload: number) => {
  const labels = useAssistantCreditLabels();
  const { client, city } = useSession();
  const [summary, setSummary] = useState<PaymentsSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currency, setCurrency] = useState('CDF');

  useEffect(() => {
    let active = true;
    setError(null);
    void getPaymentsSummary(client, filters, currency).then((result) => {
      if (!active) return;
      if (result.data) setSummary(result.data);
      else setError(labels.error(result.error));
    }).catch(() => {
      if (active) setError(labels.error(null));
    });
    return () => {
      active = false;
    };
  }, [client, city, filters.from, filters.to, currency, reload]);

  const number = createNumberFormat(labels.language === 'fr' ? 'fr-FR' : 'en-US');
  const money = (value: number) => formatCharge(value, currency, labels.language);
  const providers = (summary?.providers ?? []).map((item) => ({
    code: item.provider,
    label: labels.provider(item.provider),
    count: number.format(item.count),
    amount: money(item.amount),
  }));
  const currencyOptions = (summary?.currencies ?? ['CDF']).map((value) => ({ value, label: value }));
  return { labels, t: labels.t, summary, error, providers, number, money, currency, setCurrency, currencyOptions };
};

export type PaymentsSummaryView = ReturnType<typeof usePaymentsSummary>;
