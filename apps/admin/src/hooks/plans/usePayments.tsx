import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { useCallback, useEffect, useState } from 'react';
import { RecordNumber, StatusDot, useDebouncedValue, type TableColumn } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { formatCdf, formatDateTime } from '@mungini/utils';
import { decidePayment, listPayments } from '@/services/plans/plans.api';
import { listCities } from '@/services/posts/posts.api';
import type { PlanPayment } from '@/types/plans/plans';
import { usePlanLabels } from '@/hooks/plans/usePlanLabels';

const PAGE_SIZE = 10;
const STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'];
const DECISIONS = ['APPROVE', 'REJECT'];
const REASONS = ['PAYMENT_NOT_RECEIVED', 'AMOUNT_MISMATCH', 'REFERENCE_INVALID', 'DUPLICATE_REQUEST', 'OTHER'];
const TONES = { PENDING: 'warning', APPROVED: 'success', REJECTED: 'danger', CANCELLED: 'muted' } as const;

export type PaymentsView = ReturnType<typeof usePayments>;

export const usePayments = () => {
  const labels = usePlanLabels();
  const { client, city } = useSession();
  const [status, setStatus] = useState('PENDING');
  const [search, setSearch] = useState('');
  const q = useDebouncedValue(search, 250);
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<PlanPayment[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [selected, setSelected] = useState<PlanPayment | null>(null);
  const [decision, setDecision] = useState('');
  const [reason, setReason] = useState('');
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

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void listPayments(client, status === 'all' ? '' : status, q, page, PAGE_SIZE).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error || !result.data) {
        setError(labels.error(result.error, 'paymentsError'));
        setRows([]);
        setTotal(0);
        return;
      }
      setRows(result.data.items);
      setTotal(result.data.total);
    });
    return () => {
      active = false;
    };
  }, [client, city, status, q, page, reload]);

  const open = useCallback((payment: PlanPayment) => {
    setSelected(payment);
    setDecision('');
    setReason('');
    setFormError(null);
  }, []);

  const needsReason = decision === 'REJECT';
  const ready = Boolean(decision) && (!needsReason || Boolean(reason));

  const submit = async () => {
    if (!selected || !ready) return;
    setBusy(true);
    setFormError(null);
    const result = await decidePayment(client, selected.id, {
      decision,
      reasonCode: needsReason ? reason : null,
      expectedVersion: selected.version,
    });
    setBusy(false);
    if (result.error) {
      setFormError(labels.error(result.error));
      return;
    }
    setSelected(null);
    setNotice(labels.t('decided'));
    setReload((value) => value + 1);
  };

  const money = (value: number) => formatCdf(value, labels.language, 0);
  const planName = (payment: PlanPayment) => (labels.language === 'fr' ? payment.planNameFr : payment.planNameEn);
  const tone = (value: string) => TONES[value as keyof typeof TONES] ?? 'muted';

  const columns: TableColumn<PlanPayment>[] = [
    {
      key: 'owner',
      header: labels.t('owner'),
      cell: (row) => (
        <div className="min-w-0">
          <p className={cn(textTones.people, 'truncate font-medium')}>{row.ownerName}</p>
          <p className="truncate text-label text-muted-foreground">{planName(row)} - {row.paymentRef ?? ''}</p>
          <RecordNumber value={row.recordNumber} />
          <div className="text-label sm:hidden"><StatusDot tone={tone(row.status)} label={labels.paymentStatus(row.status)} /></div>
        </div>
      ),
    },
    { key: 'amount', header: labels.t('amount'), align: 'right', cell: (row) => <span className="whitespace-nowrap tabular-nums">{money(row.amountCdf)}</span> },
    { key: 'status', header: labels.t('status'), hideBelow: 'sm', cell: (row) => <StatusDot tone={tone(row.status)} label={labels.paymentStatus(row.status)} /> },
    { key: 'date', header: labels.t('requestedOn'), hideBelow: 'md', cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatDateTime(row.createdAt, timezone)}</span> },
  ];

  return {
    reload: () => setReload((value) => value + 1),
    errorText: labels.error,
    labels,
    status,
    setStatus,
    statusOptions: [{ value: 'all', label: labels.t('allStatuses') }, ...STATUSES.map((value) => ({ value, label: labels.paymentStatus(value) }))],
    search,
    setSearch,
    rows,
    total,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    loading,
    error,
    notice,
    columns,
    selected,
    open,
    close: () => setSelected(null),
    canDecide: selected?.status === 'PENDING',
    decision,
    setDecision: (value: string) => {
      setDecision(value);
      setReason('');
    },
    reason,
    setReason,
    decisionOptions: DECISIONS.map((value) => ({ value, label: labels.t(`decisions.${value}`) })),
    reasonOptions: REASONS.map((value) => ({ value, label: labels.reason(value) })),
    needsReason,
    ready,
    busy,
    formError,
    submit,
    selectedAmount: selected ? money(selected.amountCdf) : '',
    selectedPlan: selected ? planName(selected) : '',
    requestedAt: selected ? formatDateTime(selected.createdAt, timezone) : '',
    decidedAt: selected?.decidedAt ? formatDateTime(selected.decidedAt, timezone) : '',
  };
};
