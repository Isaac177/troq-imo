import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button, StatusDot, type TableColumn } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { formatCdf, formatDateTime } from '@mungini/utils';
import { statusToneFor } from '@mungini/theme/tones';
import { checkTopup, listTopups } from '@/services/credits/topups.api';
import { useTopupLabels } from '@/hooks/credits/useTopupLabels';
import type { CreditTopup } from '@/types/credits/topups';

const PAGE_SIZE = 5;
const POLL_MS = 8000;

export const useCreditTopups = (ownerId: string, timezone: string, reloadKey: number, onSettled: () => void) => {
  const labels = useTopupLabels();
  const t = labels.translate;
  const { client } = useSession();
  const [rows, setRows] = useState<CreditTopup[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState('');
  const pending = useRef<string[]>([]);

  const load = useCallback(async () => {
    if (!ownerId) return;
    setLoading(true);
    try {
      const result = await listTopups(client, ownerId, page, PAGE_SIZE);
      if (result.data) {
        setRows(result.data.items);
        setTotal(result.data.total);
        setError(null);
      } else setError(labels.error(result.error));
    } catch {
      setError(labels.error(null));
    } finally {
      setLoading(false);
    }
  }, [client, ownerId, page, reloadKey]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    pending.current = rows.filter((row) => row.state === 'PENDING').map((row) => row.id);
  }, [rows]);

  const check = useCallback(
    async (id: string) => {
      setChecking(id);
      try {
        const result = await checkTopup(client, ownerId, id);
        if (result.data && result.data.state !== 'PENDING') {
          await load();
          if (result.data.state === 'COMPLETED') onSettled();
        }
      } catch {
        setError(labels.error(null));
      } finally {
        setChecking('');
      }
    },
    [client, ownerId, load, onSettled],
  );

  useEffect(() => {
    if (!ownerId) return;
    const timer = setInterval(() => {
      const first = pending.current[0];
      if (first) void check(first);
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [ownerId, check]);

  const money = (value: number) => formatCdf(value, labels.language, 0);

  const columns: TableColumn<CreditTopup>[] = [
    {
      key: 'amount',
      header: t('topup.colAmount'),
      align: 'right',
      cell: (row) => (
        <div className="min-w-0">
          <p className="whitespace-nowrap tabular-nums">{money(row.amount)}</p>
          <p className="truncate text-label text-muted-foreground">{row.phoneMasked}</p>
          <div className="text-label sm:hidden"><StatusDot tone={statusToneFor(row.state)} label={labels.state(row.state)} /></div>
        </div>
      ),
    },
    { key: 'provider', header: t('topup.colProvider'), hideBelow: 'md', cell: (row) => labels.provider(row.provider) },
    {
      key: 'state',
      header: t('topup.colStatus'),
      hideBelow: 'sm',
      cell: (row) => (
        <div className="min-w-0">
          <StatusDot tone={statusToneFor(row.state)} label={labels.state(row.state)} />
          {row.reason ? <p className="truncate text-label text-muted-foreground">{labels.reason(row.reason)}</p> : null}
        </div>
      ),
    },
    { key: 'date', header: t('topup.colDate'), hideBelow: 'md', cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatDateTime(row.createdAt, timezone)}</span> },
    {
      key: 'actions',
      header: '',
      align: 'right',
      cell: (row) =>
        row.state === 'PENDING' ? (
          <Button variant="ghost" size="icon" icon={<RefreshCw />} loading={checking === row.id} aria-label={t('topup.check')} title={t('topup.check')} onClick={() => void check(row.id)} />
        ) : null,
    },
  ];

  return { t, rows, total, page, setPage, pageSize: PAGE_SIZE, loading, error, columns };
};
