import { useState } from 'react';
import { useSession } from '@mungini/session';
import { formatCdf } from '@mungini/utils';
import { startTopup } from '@/services/credits/topups.api';
import { usePayCurrencySelect } from '@/hooks/billing/usePayCurrencySelect';
import { useTopupLabels } from '@/hooks/credits/useTopupLabels';

export const TOPUP_MIN = 1000;
export const TOPUP_MAX = 5000000;
const QUICK_AMOUNTS = [10000, 25000, 50000, 100000, 250000];
const PROVIDERS = ['MPESA', 'ORANGE', 'AIRTEL'];

const digits = (text: string) => text.replace(/\D/g, '').replace(/^0+(?=\d)/, '');

export const useTopupForm = (ownerId: string, onStarted: () => void) => {
  const labels = useTopupLabels();
  const t = labels.translate;
  const { client } = useSession();
  const payCurrency = usePayCurrencySelect();
  const [amountText, setAmountText] = useState('');
  const [provider, setProvider] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const amount = Number(amountText || 0);
  const inRange = amount >= TOPUP_MIN && amount <= TOPUP_MAX;
  const invalid = amountText !== '' && !inRange;

  const reset = () => {
    setAmountText('');
    setError(null);
    setNotice('');
  };

  const submit = async () => {
    if (!ownerId || !inRange || !provider || !phone) return;
    setBusy(true);
    setError(null);
    setNotice('');
    try {
      const result = await startTopup(client, { ownerId, amount, provider, phone, currency: payCurrency.currency });
      if (result.error) setError(labels.error(result.error));
      else {
        setNotice(t('topup.requested'));
        setAmountText('');
        onStarted();
      }
    } catch {
      setError(labels.error(null));
    } finally {
      setBusy(false);
    }
  };

  return {
    t,
    amountText,
    changeAmount: (text: string) => setAmountText(digits(text)),
    pick: (value: number) => setAmountText(String(value)),
    quick: QUICK_AMOUNTS.map((value) => ({ value, label: formatCdf(value, labels.language, 0) })),
    provider,
    setProvider,
    providerOptions: PROVIDERS.map((value) => ({ value, label: labels.provider(value) })),
    phone,
    setPhone,
    busy,
    error,
    notice,
    invalid,
    canSubmit: Boolean(ownerId) && inRange && Boolean(provider) && Boolean(phone) && !busy,
    rangeText: `${t('topup.range')} ${formatCdf(TOPUP_MIN, labels.language, 0)} - ${formatCdf(TOPUP_MAX, labels.language, 0)}`,
    totalText: inRange ? payCurrency.format(amount) : '',
    payCurrency,
    reset,
    submit,
  };
};

export type TopupFormView = ReturnType<typeof useTopupForm>;
