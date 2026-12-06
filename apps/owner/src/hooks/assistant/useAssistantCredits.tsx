import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, RecordNumber, StatusDot, type TableColumn } from '@mungini/ui-web';
import { RefreshCw } from 'lucide-react';
import { useSession } from '@mungini/session';
import { formatCharge, formatDateTime, createNumberFormat } from '@mungini/utils';
import { statusToneFor } from '@mungini/theme/tones';
import { usePayCurrencySelect } from '@/hooks/billing/usePayCurrencySelect';
import { useCreditConverter } from '@/hooks/assistant/useCreditConverter';
import { useAssistantUsage } from '@/hooks/assistant/useAssistantUsage';
import { useCreditLabels } from '@/hooks/assistant/useCreditLabels';
import { checkCreditPurchase, createCreditPurchase, listCreditPacks, listCreditPurchases } from '@/services/assistant/credits.api';
import { listCities } from '@/services/properties/properties.api';
import type { CreditOffers, CreditPurchase } from '@/types/assistant/credits';

const PAGE_SIZE = 8;
const PROVIDERS = ['MPESA', 'ORANGE', 'AIRTEL'];

export const useAssistantCredits = () => {
  const labels = useCreditLabels();
  const t = labels.translate;
  const { session, client, city } = useSession();
  const owners = session?.owners ?? [];
  const [ownerId, setOwnerId] = useState(owners[0]?.ownerId ?? '');
  const [offers, setOffers] = useState<CreditOffers | null>(null);
  const payCurrency = usePayCurrencySelect();
  const converter = useCreditConverter(offers, payCurrency);
  const [provider, setProvider] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [rows, setRows] = useState<CreditPurchase[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [reload, setReload] = useState(0);
  const [timezone, setTimezone] = useState('UTC');
  const usage = useAssistantUsage(ownerId, reload);

  useEffect(() => {
    if (!owners.some((owner) => owner.ownerId === ownerId)) setOwnerId(owners[0]?.ownerId ?? '');
  }, [owners, ownerId]);

  useEffect(() => {
    let active = true;
    void listCities(client).then(({ data }) => {
      const match = data?.data.find((item) => item.code === city);
      if (active && match) setTimezone(match.timezone);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, city]);

  useEffect(() => {
    if (!ownerId) return;
    let active = true;
    void listCreditPacks(client, ownerId).then((result) => {
      if (!active || !result.data) return;
      setOffers(result.data);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, ownerId, city, reload]);

  const load = useCallback(async () => {
    if (!ownerId) return;
    setLoading(true);
    try {
      const result = await listCreditPurchases(client, ownerId, page, PAGE_SIZE);
      if (result.data) {
        setRows(result.data.items);
        setTotal(result.data.total);
      } else setError(labels.error(result.error));
    } catch {
      setError(labels.error(null));
    } finally {
      setLoading(false);
    }
  }, [client, ownerId, page, city, reload]);

  useEffect(() => {
    void load();
  }, [load]);

  const submit = async () => {
    if (!ownerId || !converter.credits || !converter.inRange || !provider || !phone) return;
    setBusy(true);
    setError(null);
    setNotice('');
    try {
      const result = await createCreditPurchase(client, { ownerId, credits: converter.credits, provider, phone, currency: payCurrency.currency });
      if (result.error) setError(labels.error(result.error));
      else {
        setNotice(t('requested'));
        setPage(1);
        setReload((value) => value + 1);
      }
    } catch {
      setError(labels.error(null));
    } finally {
      setBusy(false);
    }
  };

  const pending = useRef<string[]>([]);

  useEffect(() => {
    pending.current = rows.filter((row) => row.status === 'PENDING').map((row) => row.id);
  }, [rows]);

  const check = useCallback(
    async (id: string) => {
      try {
        const result = await checkCreditPurchase(client, id);
        if (result.error) setError(labels.error(result.error));
        else if (result.data && result.data.status !== 'PENDING') setReload((value) => value + 1);
      } catch {
        setError(labels.error(null));
      }
    },
    [client],
  );

  useEffect(() => {
    if (!ownerId) return;
    const timer = setInterval(() => {
      const first = pending.current[0];
      if (first) void check(first);
    }, 8000);
    return () => clearInterval(timer);
  }, [ownerId, check]);

  const number = createNumberFormat(labels.language === 'fr' ? 'fr-FR' : 'en-US');

  const columns: TableColumn<CreditPurchase>[] = [
    {
      key: 'credits',
      header: t('colCredits'),
      align: 'right',
      cell: (row) => (
        <div className="min-w-0">
          <p className="tabular-nums">{number.format(row.credits)}</p>
          <RecordNumber value={row.recordNumber} />
          <div className="text-label sm:hidden"><StatusDot tone={statusToneFor(row.status)} label={labels.status(row.status)} /></div>
        </div>
      ),
    },
    { key: 'amount', header: t('colAmount'), align: 'right', cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatCharge(row.chargedAmount, row.currency, labels.language)}</span> },
    { key: 'provider', header: t('colProvider'), hideBelow: 'md', cell: (row) => labels.provider(row.provider) },
    {
      key: 'status',
      header: t('colStatus'),
      hideBelow: 'sm',
      cell: (row) => (
        <div className="min-w-0">
          <StatusDot tone={statusToneFor(row.status)} label={labels.status(row.status)} />
          {row.reason ? <p className="truncate text-label text-muted-foreground">{labels.reason(row.reason)}</p> : null}
        </div>
      ),
    },
    { key: 'date', header: t('colDate'), hideBelow: 'md', cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatDateTime(row.createdAt, timezone)}</span> },
    {
      key: 'actions',
      header: '',
      align: 'right',
      cell: (row) => (row.status === 'PENDING' ? <Button variant="ghost" size="icon" icon={<RefreshCw />} aria-label={t('check')} title={t('check')} onClick={() => void check(row.id)} /> : null),
    },
  ];

  return {
    labels, t, usage, reload, owners, ownerId, setOwnerId, converter, provider, setProvider, phone, setPhone, busy, error, notice, submit,
    rows, total, page, setPage, pageSize: PAGE_SIZE, loading, columns,
    ownerOptions: owners.map((owner) => ({ value: owner.ownerId, label: owner.displayName })),
    providerOptions: PROVIDERS.map((value) => ({ value, label: labels.provider(value) })),
    totalText: converter.credits > 0 ? payCurrency.format(converter.total) : '',
    payCurrency,
    creditsText: number.format(converter.credits),
    tokensText: number.format(converter.tokens),
    rangeText: `${t('rangeMin')} ${number.format(converter.min)}, ${t('rangeMax')} ${number.format(converter.max)}`,
    packView: (offers?.packs ?? []).map((pack) => ({ credits: pack.credits, credits_text: number.format(pack.credits), price: payCurrency.format(pack.amountCdf), tokens: number.format(pack.credits * (offers?.tokensPerCredit ?? 0)), active: pack.credits === converter.credits })),
    canSubmit: Boolean(ownerId && converter.credits && converter.inRange && provider && phone.trim()) && !busy,
  };
};

export type AssistantCreditsView = ReturnType<typeof useAssistantCredits>;
