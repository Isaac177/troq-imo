import { useCallback, useEffect, useState } from 'react';
import { RecordNumber, StatusDot, type TableColumn } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { createNumberFormat, formatCdf, formatDateTime } from '@mungini/utils';
import { useAssistantCreditLabels } from '@/hooks/assistantCredits/useAssistantCreditLabels';
import { listCreditMovements } from '@/services/assistantCredits/payments.api';
import type { CreditMovement, PaymentFilters } from '@/types/assistantCredits/payments';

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

  const columns: TableColumn<CreditMovement>[] = [
    {
      key: 'owner',
      header: t('owner'),
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{row.ownerName}</p>
          {row.note ? <p className="truncate text-label text-muted-foreground">{row.note}</p> : null}
          <RecordNumber value={row.recordNumber} />
          <div className="text-label sm:hidden"><StatusDot tone={tones[row.kind]} label={t(`kinds.${row.kind}`)} /></div>
        </div>
      ),
    },
    { key: 'kind', header: t('movement'), hideBelow: 'sm', cell: (row) => <StatusDot tone={tones[row.kind]} label={t(`kinds.${row.kind}`)} /> },
    { key: 'credits', header: t('credits'), align: 'right', cell: (row) => <span className="tabular-nums">{row.credits === null ? '' : number.format(row.kind === 'REMOVE' ? -Math.abs(row.credits) : row.credits)}</span> },
    { key: 'amount', header: t('amount'), align: 'right', hideBelow: 'sm', cell: (row) => <span className="whitespace-nowrap tabular-nums">{money(row.amountCdf)}</span> },
    { key: 'date', header: t('date'), hideBelow: 'md', cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatDateTime(row.createdAt, timezone)}</span> },
  ];

  return {
    labels, t, kind, setKind, rows, total, page, setPage, pageSize: PAGE_SIZE, loading, error, columns,
    kindOptions: [{ value: 'all', label: t('allKinds') }, ...KINDS.map((value) => ({ value, label: t(`kinds.${value}`) }))],
  };
};

export type CreditMovementsView = ReturnType<typeof useCreditMovements>;
