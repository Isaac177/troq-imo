import { useCallback, useEffect, useState } from 'react';
import { RecordNumber, StatusDot, cn, type TableColumn } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { formatCharge, formatDateTime, createNumberFormat } from '@mungini/utils';
import { statusToneFor } from '@mungini/theme/tones';
import { useAssistantCreditLabels } from '@/hooks/assistantCredits/useAssistantCreditLabels';
import { listPaymentPurchases } from '@/services/assistantCredits/payments.api';
import type { AssistantPurchase } from '@/types/assistantCredits/assistantCredits';
import type { PaymentFilters } from '@/types/assistantCredits/payments';
import NameCell from '@/components/table/NameCell';

const PAGE_SIZE = 10;
const STATUSES = ['PENDING', 'COMPLETED', 'FAILED', 'CANCELLED'];

export const useCreditPurchases = (filters: PaymentFilters, timezone: string, reload: number) => {
  const labels = useAssistantCreditLabels();
  const t = labels.t;
  const { client, city } = useSession();
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<AssistantPurchase[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<AssistantPurchase | null>(null);

  useEffect(() => {
    setPage(1);
  }, [status, filters.q, filters.from, filters.to, city]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await listPaymentPurchases(client, filters, status === 'all' ? '' : status, page, PAGE_SIZE);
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
  }, [client, city, status, page, filters.q, filters.from, filters.to, reload]);

  useEffect(() => {
    void load();
  }, [load]);

  const number = createNumberFormat(labels.language === 'fr' ? 'fr-FR' : 'en-US');

  const cell = 'py-1.5 whitespace-nowrap';
  const columns: TableColumn<AssistantPurchase>[] = [
    { key: 'record', header: t('number'), className: cell, cell: (row) => <RecordNumber value={row.recordNumber} /> },
    {
      key: 'owner',
      header: t('owner'),
      className: cn(cell, 'max-w-[160px] truncate'),
      cell: (row) => (
        <div className="min-w-0">
          <NameCell name={row.ownerName} ownerId={row.ownerId} />
          <span className="block text-label text-muted-foreground sm:hidden">{labels.provider(row.provider)} {row.phone}</span>
        </div>
      ),
    },
    { key: 'provider', header: t('provider'), hideBelow: 'sm', className: cell, cell: (row) => labels.provider(row.provider) },
    { key: 'phone', header: t('phone'), hideBelow: 'md', className: cell, cell: (row) => <span className="tabular-nums">{row.phone}</span> },
    { key: 'credits', header: t('credits'), align: 'right', className: cell, cell: (row) => <span className="tabular-nums">{number.format(row.credits)}</span> },
    { key: 'amount', header: t('amount'), align: 'right', hideBelow: 'sm', className: cell, cell: (row) => <span className="tabular-nums">{formatCharge(row.chargedAmount, row.currency, labels.language)}</span> },
    { key: 'status', header: t('status'), className: cell, cell: (row) => <StatusDot tone={statusToneFor(row.status)} label={labels.status(row.status)} /> },
    { key: 'reference', header: t('reference'), hideBelow: 'lg', className: cn(cell, 'max-w-[140px] truncate font-mono text-label'), cell: (row) => row.paymentRef ?? '' },
    { key: 'reason', header: t('reason'), hideBelow: 'lg', className: cn(cell, 'max-w-[160px] truncate text-label text-muted-foreground'), cell: (row) => (row.reason ? labels.reason(row.reason) : '') },
    { key: 'date', header: t('requestedOn'), hideBelow: 'md', className: cell, cell: (row) => <span className="tabular-nums">{formatDateTime(row.createdAt, timezone)}</span> },
    { key: 'settled', header: t('decidedOn'), hideBelow: 'lg', className: cell, cell: (row) => <span className="tabular-nums">{row.decidedAt ? formatDateTime(row.decidedAt, timezone) : ''}</span> },
  ];

  return {
    errorText: labels.error,
    labels, t, status, setStatus, rows, total, page, setPage, pageSize: PAGE_SIZE, loading, error, columns,
    statusOptions: [{ value: 'all', label: t('allStatuses') }, ...STATUSES.map((value) => ({ value, label: labels.status(value) }))],
    selected,
    open: (purchase: AssistantPurchase) => {
      setSelected(purchase);
    },
    close: () => setSelected(null),
    selectedAmount: selected ? formatCharge(selected.chargedAmount, selected.currency, labels.language) : '',
    selectedCredits: selected ? number.format(selected.credits) : '',
    requestedAt: selected ? formatDateTime(selected.createdAt, timezone) : '',
    decidedAt: selected?.decidedAt ? formatDateTime(selected.decidedAt, timezone) : '',
  };
};

export type CreditPurchasesView = ReturnType<typeof useCreditPurchases>;
