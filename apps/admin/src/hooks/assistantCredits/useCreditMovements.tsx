import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RecordNumber, StatusDot, cn, type TableColumn } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { createNumberFormat, formatCdf, formatDateTime } from '@mungini/utils';
import { useAssistantCreditLabels } from '@/hooks/assistantCredits/useAssistantCreditLabels';
import { listCreditMovements } from '@/services/assistantCredits/payments.api';
import type { CreditMovement, PaymentFilters } from '@/types/assistantCredits/payments';
import NameCell from '@/components/table/NameCell';

const PAGE_SIZE = 10;
const KINDS = ['TOPUP', 'GRANT', 'REMOVE'];
const tones = { TOPUP: 'success', GRANT: 'info', REMOVE: 'danger' } as const;

export const useCreditMovements = (filters: PaymentFilters, timezone: string, reload: number) => {
  const labels = useAssistantCreditLabels();
  const t = labels.t;
  const { client, city } = useSession();
  const [kind, setKind] = useState('all');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<CreditMovement[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    setPage(1);
  }, [kind, filters.q, filters.from, filters.to, city]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await listCreditMovements(client, filters, kind === 'all' ? '' : kind, page, PAGE_SIZE);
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
  }, [client, city, kind, page, filters.q, filters.from, filters.to, reload]);

  useEffect(() => {
    void load();
  }, [load]);

  const number = createNumberFormat(labels.language === 'fr' ? 'fr-FR' : 'en-US');
  const money = (value: number) => formatCdf(value, labels.language, 0);

  const cell = 'py-1.5 whitespace-nowrap';
  const columns: TableColumn<CreditMovement>[] = [
    { key: 'record', header: t('number'), className: cell, cell: (row) => <RecordNumber value={row.recordNumber} /> },
    { key: 'owner', header: t('owner'), className: cn(cell, 'max-w-[160px] truncate font-medium'), cell: (row) => <NameCell name={row.ownerName} ownerId={row.ownerId} /> },
    { key: 'kind', header: t('movement'), className: cell, cell: (row) => <StatusDot tone={tones[row.kind]} label={t(`kinds.${row.kind}`)} /> },
    { key: 'credits', header: t('credits'), align: 'right', className: cell, cell: (row) => <span className="tabular-nums">{row.credits === null ? '' : number.format(row.kind === 'REMOVE' ? -Math.abs(row.credits) : row.credits)}</span> },
    { key: 'amount', header: t('amount'), align: 'right', hideBelow: 'sm', className: cell, cell: (row) => <span className="tabular-nums">{money(row.amountCdf)}</span> },
    { key: 'note', header: t('note'), hideBelow: 'md', className: cn(cell, 'max-w-[240px] truncate text-muted-foreground'), cell: (row) => row.note ?? '' },
    { key: 'date', header: t('date'), hideBelow: 'md', className: cell, cell: (row) => <span className="tabular-nums">{formatDateTime(row.createdAt, timezone)}</span> },
  ];

  return {
    open: (row: CreditMovement) => navigate(`/assistant-credits/movements/${row.id}`),
    labels, t, kind, setKind, rows, total, page, setPage, pageSize: PAGE_SIZE, loading, error, columns,
    kindOptions: [{ value: 'all', label: t('allKinds') }, ...KINDS.map((value) => ({ value, label: t(`kinds.${value}`) }))],
  };
};

export type CreditMovementsView = ReturnType<typeof useCreditMovements>;
