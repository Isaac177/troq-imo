import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { RecordNumber, StatusDot, useDebouncedValue, type TableColumn } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { formatCharge, formatDateTime } from '@mungini/utils';
import { decidePayment, listPayments } from '@/services/plans/plans.api';
import { listCities } from '@/services/posts/posts.api';
import NameCell from '@/components/table/NameCell';
import { cell, clip } from '@/utils/table/compact';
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
  const navigate = useNavigate();
  const location = useLocation();
  const wanted = useRef<string | null>(null);

  useEffect(() => {
    const incoming = location.state as { open?: string; search?: string } | null;
    if (!incoming?.open) return;
    wanted.current = incoming.open;
    setStatus('all');
    setSearch(incoming.search ?? '');
    navigate(location.pathname, { replace: true, state: null });
  }, [location, navigate]);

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
      const target = result.data.items.find((item) => item.id === wanted.current);
      if (target) {
        wanted.current = null;
        select(target);
      }
    });
    return () => {
      active = false;
    };
  }, [client, city, status, q, page, reload]);

  const select = useCallback((payment: PlanPayment) => {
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

  const planName = (payment: PlanPayment) => (labels.language === 'fr' ? payment.planNameFr : payment.planNameEn);
  const tone = (value: string) => TONES[value as keyof typeof TONES] ?? 'muted';

  const columns: TableColumn<PlanPayment>[] = [
    { key: 'record', header: labels.t('recordNumber'), className: cell, cell: (row) => <RecordNumber value={row.recordNumber} /> },
    { key: 'owner', header: labels.t('owner'), className: clip('max-w-[180px]'), cell: (row) => <NameCell name={row.ownerName} src={row.ownerLogoUrl} className={textTones.people} /> },
    { key: 'plan', header: labels.t('plan'), hideBelow: 'sm', className: clip('max-w-[140px]'), cell: (row) => planName(row) },
    { key: 'reference', header: labels.t('reference'), hideBelow: 'lg', className: clip('max-w-[160px]'), cell: (row) => <span className="font-mono text-label text-muted-foreground">{row.paymentRef ?? ''}</span> },
    { key: 'amount', header: labels.t('amount'), align: 'right', className: cell, cell: (row) => <span className="tabular-nums">{formatCharge(row.chargedAmount, row.currency, labels.language)}</span> },
    { key: 'status', header: labels.t('status'), className: cell, cell: (row) => <StatusDot tone={tone(row.status)} label={labels.paymentStatus(row.status)} /> },
    { key: 'date', header: labels.t('requestedOn'), hideBelow: 'md', className: cell, cell: (row) => <span className="tabular-nums">{formatDateTime(row.createdAt, timezone)}</span> },
    { key: 'decided', header: labels.t('decidedOn'), hideBelow: 'lg', className: cell, cell: (row) => <span className="tabular-nums">{row.decidedAt ? formatDateTime(row.decidedAt, timezone) : ''}</span> },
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
    open: (payment: PlanPayment) => navigate(`/plan-payments/${payment.id}`),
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
    selectedAmount: selected ? formatCharge(selected.chargedAmount, selected.currency, labels.language) : '',
    selectedPlan: selected ? planName(selected) : '',
    requestedAt: selected ? formatDateTime(selected.createdAt, timezone) : '',
    decidedAt: selected?.decidedAt ? formatDateTime(selected.decidedAt, timezone) : '',
  };
};
