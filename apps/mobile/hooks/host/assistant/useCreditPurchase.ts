import { useCallback, useEffect, useRef, useState } from 'react';
import { usePayCurrency } from '@mungini/hooks';
import { useSession } from '@mungini/session';
import { formatCharge, formatDateTime } from '@mungini/utils';
import { useNamespaceCopy } from '@/hooks/account/useNamespaceCopy';
import { useAssistantCopy } from '@/hooks/host/assistant/useAssistantCopy';
import { fetchPublicRates } from '@/services/host/currency.api';
import { checkCreditPurchase, createCreditPurchase, listCreditPacks, listCreditPurchases } from '@/services/host/credits.api';
import { hostTimeZone } from '@/utils/host/zone';
import type { CreditOffers, CreditPurchase } from '@/types/host/credits';

const providers = ['MPESA', 'ORANGE', 'AIRTEL'];
const pageSize = 10;

export const useCreditPurchase = (ownerId: string) => {
  const { client } = useSession();
  const { language } = useAssistantCopy();
  const copy = useNamespaceCopy('ownerAssistantCredits');
  const [offers, setOffers] = useState<CreditOffers | null>(null);
  const [purchases, setPurchases] = useState<CreditPurchase[]>([]);
  const [credits, setCredits] = useState(0);
  const [provider, setProvider] = useState('');
  const [phone, setPhone] = useState('');
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const fetchRates = useCallback(() => fetchPublicRates(client), [client]);
  const pay = usePayCurrency({ fetchRates, language });

  const lookup = (prefix: string, code: string) => {
    const key = `${prefix}.${code}`;
    const text = copy(key);
    return text === key ? code : text;
  };
  const failure = (code: string | null) => {
    const key = `errors.${code ?? ''}`;
    const text = copy(key);
    return text === key ? copy('error') : text;
  };

  const load = useCallback(async () => {
    const [packs, history] = await Promise.all([listCreditPacks(client, ownerId), listCreditPurchases(client, ownerId, 1, pageSize)]);
    if (!packs.data) {
      setState('error');
      return;
    }
    setOffers(packs.data);
    setPurchases(history.data?.items ?? []);
    setState('ready');
  }, [client, ownerId]);

  useEffect(() => {
    setState('loading');
    void load().catch(() => setState('error'));
  }, [load]);

  const canSubmit = !busy && credits > 0 && provider !== '' && phone.trim() !== '';

  const submit = async () => {
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    setNotice('');
    try {
      const result = await createCreditPurchase(client, { ownerId, credits, provider, phone, currency: pay.currency });
      if (result.error) {
        setError(failure(result.error));
        return;
      }
      setNotice(copy('requested'));
      setCredits(0);
      await load();
    } catch {
      setError(failure(null));
    } finally {
      setBusy(false);
    }
  };

  const pending = useRef<string[]>([]);

  useEffect(() => {
    pending.current = purchases.filter((row) => row.status === 'PENDING').map((row) => row.id);
  }, [purchases]);

  const check = useCallback(
    async (id: string) => {
      try {
        const result = await checkCreditPurchase(client, id);
        if (result.error) setError(failure(result.error));
        else if (result.data && result.data.status !== 'PENDING') await load();
      } catch {
        setError(failure(null));
      }
    },
    [client, load],
  );

  useEffect(() => {
    const timer = setInterval(() => {
      const first = pending.current[0];
      if (first) void check(first);
    }, 8000);
    return () => clearInterval(timer);
  }, [check]);

  const picked = (offers?.packs ?? []).find((pack) => pack.credits === credits);

  return {
    state,
    reload: load,
    busy,
    error,
    notice,
    canSubmit,
    submit,
    check,
    phone,
    setPhone,
    provider,
    setProvider,
    packs: (offers?.packs ?? []).map((pack) => ({
      credits: pack.credits,
      credits_text: pack.credits.toLocaleString('fr-FR'),
      price: pay.format(pack.amountCdf),
      tokens: (pack.credits * (offers?.tokensPerCredit ?? 0)).toLocaleString('fr-FR'),
      active: pack.credits === credits,
    })),
    pick: setCredits,
    total: picked ? pay.format(picked.amountCdf) : '',
    currencyItems: pay.multi ? pay.options.map((value) => ({ value, label: value, active: pay.currency === value })) : [],
    setCurrency: pay.setCurrency,
    providerItems: providers.map((value) => ({ value, label: lookup('providers', value), active: provider === value })),
    history: purchases.map((row) => ({
      id: row.id,
      credits: row.credits.toLocaleString('fr-FR'),
      amount: formatCharge(row.chargedAmount, row.currency, language),
      status: lookup('statuses', row.status),
      provider: lookup('providers', row.provider),
      date: formatDateTime(row.createdAt, hostTimeZone),
      pending: row.status === 'PENDING',
      reason: row.reason ? lookup('reasons', row.reason) : '',
    })),
    labels: {
      title: copy('title'),
      packs: copy('packsTitle'),
      noPacks: copy('noPacks'),
      tokens: copy('tokensAbout'),
      checkout: copy('checkoutTitle'),
      provider: copy('providerLabel'),
      payIn: copy('payIn'),
      phone: copy('phoneLabel'),
      help: copy('howItWorks'),
      submit: copy('submit'),
      total: copy('summaryTotal'),
      history: copy('historyTitle'),
      empty: copy('empty'),
      check: copy('check'),
      error: copy('error'),
      unit: copy('creditsUnit'),
    },
  };
};

export type CreditPurchaseView = ReturnType<typeof useCreditPurchase>;
