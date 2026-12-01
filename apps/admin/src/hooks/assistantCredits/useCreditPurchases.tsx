import { useCallback, useEffect, useState } from 'react';
import { RecordNumber, StatusDot, useDebouncedValue, type TableColumn } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { formatCdf, formatDateTime, createNumberFormat } from '@mungini/utils';
import { statusToneFor } from '@mungini/theme/tones';
import { useAssistantCreditLabels } from '@/hooks/assistantCredits/useAssistantCreditLabels';
import { decideAssistantPurchase, listAssistantPurchases } from '@/services/assistantCredits/assistantCredits.api';
import { listCities } from '@/services/posts/posts.api';
import type { AssistantPurchase } from '@/types/assistantCredits/assistantCredits';

const PAGE_SIZE = 10;
const STATUSES = ['PENDING', 'COMPLETED', 'FAILED', 'CANCELLED'];
const DECISIONS = ['COMPLETE', 'FAIL'];

export const useCreditPurchases = () => {
  const labels = useAssistantCreditLabels();
  const t = labels.t;
  const { client, city } = useSession();
  const [status, setStatus] = useState('PENDING');
  const [search, setSearch] = useState('');
  const q = useDebouncedValue(search, 250);
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<AssistantPurchase[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [selected, setSelected] = useState<AssistantPurchase | null>(null);
  const [decision, setDecision] = useState('');
  const [reason, setReason] = useState('');
  const [reference, setReference] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [timezone, setTimezone] = useState('UTC');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    setPage(1);
  }, [status, q, city]);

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

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await listAssistantPurchases(client, status === 'all' ? '' : status, q, page, PAGE_SIZE);
      if (!result.data) {
        setError(labels.error(result.error));
        setRows([]);
        setTotal(0);
        return;
      }
      setRows(result.data.items);
      setTotal(result.data.total);
    } catch {
      setError(labels.error(null));
    } finally {
      setLoading(false);
    }
  }, [client, city, status, q, page, reload]);

  useEffect(() => {
    void load();
  }, [load]);

  const needsReason = decision === 'FAIL';
  const ready = Boolean(decision) && (!needsReason || Boolean(reason.trim()));

  const submit = async () => {
    if (!selected || !ready) return;
    setBusy(true);
    setFormError(null);
    try {
      const result = await decideAssistantPurchase(client, selected.id, { decision, paymentRef: reference.trim() || null, reason: needsReason ? reason.trim() : null, expectedVersion: selected.version });
      if (result.error) {
        setFormError(labels.error(result.error));
        return;
      }
      setSelected(null);
      setNotice(t('decided'));
      setReload((value) => value + 1);
    } catch {
      setFormError(labels.error(null));
    } finally {
      setBusy(false);
    }
  };

  const money = (value: number) => formatCdf(value, labels.language, 0);
  const number = createNumberFormat(labels.language === 'fr' ? 'fr-FR' : 'en-US');

  const columns: TableColumn<AssistantPurchase>[] = [
    {
      key: 'owner',
      header: t('owner'),
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{row.ownerName}</p>
          <p className="truncate text-label text-muted-foreground">{labels.provider(row.provider)} - {row.phone}</p>
          <RecordNumber value={row.recordNumber} />
          <div className="text-label sm:hidden"><StatusDot tone={statusToneFor(row.status)} label={labels.status(row.status)} /></div>
        </div>
      ),
    },
    { key: 'credits', header: t('credits'), align: 'right', cell: (row) => <span className="tabular-nums">{number.format(row.credits)}</span> },
    { key: 'amount', header: t('amount'), align: 'right', hideBelow: 'sm', cell: (row) => <span className="whitespace-nowrap tabular-nums">{money(row.amountCdf)}</span> },
    { key: 'status', header: t('status'), hideBelow: 'sm', cell: (row) => <StatusDot tone={statusToneFor(row.status)} label={labels.status(row.status)} /> },
    { key: 'date', header: t('requestedOn'), hideBelow: 'md', cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatDateTime(row.createdAt, timezone)}</span> },
  ];

  return {
    reload: () => setReload((value) => value + 1),
    errorText: labels.error,
    labels, t, status, setStatus, search, setSearch, rows, total, page, setPage, pageSize: PAGE_SIZE, loading, error, notice, columns,
    statusOptions: [{ value: 'all', label: t('allStatuses') }, ...STATUSES.map((value) => ({ value, label: labels.status(value) }))],
    selected,
    open: (purchase: AssistantPurchase) => {
      setSelected(purchase);
      setDecision('');
      setReason('');
      setReference('');
      setFormError(null);
    },
    close: () => setSelected(null),
    canDecide: selected?.status === 'PENDING',
    decision, setDecision: (value: string) => { setDecision(value); setReason(''); },
    reason, setReason, reference, setReference, needsReason, ready, busy, formError, submit,
    decisionOptions: DECISIONS.map((value) => ({ value, label: t(`decisions.${value}`) })),
    selectedAmount: selected ? money(selected.amountCdf) : '',
    selectedCredits: selected ? number.format(selected.credits) : '',
    requestedAt: selected ? formatDateTime(selected.createdAt, timezone) : '',
    decidedAt: selected?.decidedAt ? formatDateTime(selected.decidedAt, timezone) : '',
  };
};

export type CreditPurchasesView = ReturnType<typeof useCreditPurchases>;
