import { useCallback, useEffect, useState } from 'react';
import { useDebouncedValue, type SortState, type TableColumn } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { createNumberFormat, formatCdf, formatDateTime } from '@mungini/utils';
import { useCityTimezone } from '@/hooks/credits/useCityTimezone';
import { useConsumptionLabels } from '@/hooks/assistantConsumption/useConsumptionLabels';
import { listConsumptionOwners } from '@/services/assistantCredits/consumption.api';
import type { AssistantConsumptionOwner } from '@/types/assistantCredits/assistantCredits';
import NameCell from '@/components/table/NameCell';

const PAGE_SIZE = 10;

export const useConsumptionOwners = (reloadToken: number) => {
  const labels = useConsumptionLabels();
  const t = labels.t;
  const { client, can, city } = useSession();
  const { timezone } = useCityTimezone();
  const allowed = can('agent.consumption.read');
  const [search, setSearch] = useState('');
  const q = useDebouncedValue(search, 250);
  const [sort, setSort] = useState<SortState>({ sortBy: 'activity', sortDir: 'desc' });
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<AssistantConsumptionOwner[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<AssistantConsumptionOwner | null>(null);

  useEffect(() => { setPage(1); }, [q, sort, city]);

  const load = useCallback(async () => {
    if (!allowed) return;
    setLoading(true);
    setError(null);
    try {
      const result = await listConsumptionOwners(client, q, sort.sortBy ?? 'activity', sort.sortDir === 'desc', page, PAGE_SIZE);
      if (!result.data) {
        setError(labels.error(result.error));
        return;
      }
      setRows(result.data.items);
      setTotal(result.data.total);
      setSelected((current) => result.data?.items.find((item) => item.ownerId === current?.ownerId) ?? current);
    } catch {
      setError(labels.error(null));
    } finally {
      setLoading(false);
    }
  }, [client, allowed, q, sort, page, city, reloadToken]);

  useEffect(() => { void load(); }, [load]);

  const language = labels.language;
  const number = createNumberFormat(language === 'fr' ? 'fr-FR' : 'en-US');
  const money = (value: number) => formatCdf(value, language, 0);
  const columns: TableColumn<AssistantConsumptionOwner>[] = [
    {
      key: 'name', header: t('business'), sortable: true,
      cell: (row) => (
        <div className="min-w-0">
          <NameCell name={row.ownerName} ownerId={row.ownerId} />
          <p className="text-label tabular-nums text-muted-foreground sm:hidden">{t('balance')}: {money(row.balanceCdf)}</p>
        </div>
      ),
    },
    { key: 'balance', header: t('balance'), sortable: true, align: 'right', cell: (row) => <span className="whitespace-nowrap tabular-nums">{money(row.balanceCdf)}</span> },
    { key: 'bought', header: t('bought'), sortable: true, align: 'right', hideBelow: 'md', cell: (row) => <span className="tabular-nums">{number.format(row.creditsBought)}</span> },
    { key: 'spent', header: t('spentMonth'), sortable: true, align: 'right', hideBelow: 'sm', cell: (row) => <span className="tabular-nums">{number.format(row.creditsSpentMonth)}</span> },
    { key: 'tasks', header: t('tasksMonth'), sortable: true, align: 'right', hideBelow: 'md', cell: (row) => <span className="tabular-nums">{number.format(row.tasksMonth)}</span> },
    { key: 'tokens', header: t('tokensMonth'), sortable: true, align: 'right', hideBelow: 'lg', cell: (row) => <span className="tabular-nums">{number.format(row.tokensMonth)}</span> },
    { key: 'activity', header: t('lastActivity'), sortable: true, hideBelow: 'lg', cell: (row) => <span className="whitespace-nowrap tabular-nums">{row.lastActivityAt ? formatDateTime(row.lastActivityAt, timezone) : t('never')}</span> },
  ];

  return {
    labels, t, allowed, search, setSearch, sort, setSort, rows, total, page, setPage, pageSize: PAGE_SIZE, loading, error, columns, selected, timezone,
    open: setSelected, close: () => setSelected(null),
  };
};

export type ConsumptionOwnersView = ReturnType<typeof useConsumptionOwners>;
