import { useEffect, useState } from 'react';
import { RecordNumber, StatusDot, type TableColumn } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { statusToneFor, textTones } from '@mungini/theme/tones';
import { createNumberFormat, formatCdf, formatDateTime } from '@mungini/utils';
import { useConsumptionLabels } from '@/hooks/assistantConsumption/useConsumptionLabels';
import { listOwnerLedger, listOwnerTasks } from '@/services/assistantCredits/consumption.api';
import type { AssistantConsumptionOwner, AssistantConsumptionTask, AssistantLedgerRow } from '@/types/assistantCredits/assistantCredits';

const PAGE_SIZE = 8;

export const useOwnerHistory = (owner: AssistantConsumptionOwner | null, timezone: string, reloadToken: number) => {
  const labels = useConsumptionLabels();
  const t = labels.t;
  const { client } = useSession();
  const [tab, setTab] = useState<'ledger' | 'tasks'>('ledger');
  const [ledgerPage, setLedgerPage] = useState(1);
  const [taskPage, setTaskPage] = useState(1);
  const [ledger, setLedger] = useState<AssistantLedgerRow[]>([]);
  const [ledgerTotal, setLedgerTotal] = useState(0);
  const [tasks, setTasks] = useState<AssistantConsumptionTask[]>([]);
  const [taskTotal, setTaskTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ownerId = owner?.ownerId ?? null;

  useEffect(() => {
    setTab('ledger');
    setLedgerPage(1);
    setTaskPage(1);
  }, [ownerId]);

  useEffect(() => {
    if (!ownerId) return;
    let active = true;
    setLoading(true);
    setError(null);
    const request = tab === 'ledger' ? listOwnerLedger(client, ownerId, ledgerPage, PAGE_SIZE) : listOwnerTasks(client, ownerId, taskPage, PAGE_SIZE);
    void request.then((result) => {
      if (!active) return;
      if (!result.data) {
        setError(labels.error(result.error));
        return;
      }
      if (tab === 'ledger') {
        setLedger(result.data.items as AssistantLedgerRow[]);
        setLedgerTotal(result.data.total);
      } else {
        setTasks(result.data.items as AssistantConsumptionTask[]);
        setTaskTotal(result.data.total);
      }
    }).catch(() => { if (active) setError(labels.error(null)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [client, ownerId, tab, ledgerPage, taskPage, reloadToken]);

  const language = labels.language;
  const number = createNumberFormat(language === 'fr' ? 'fr-FR' : 'en-US');
  const signed = (value: number) => (value > 0 ? `+${number.format(value)}` : number.format(value));
  const ledgerColumns: TableColumn<AssistantLedgerRow>[] = [
    {
      key: 'kind', header: t('kind'),
      cell: (row) => (
        <div className="min-w-0">
          <p className="font-medium">{labels.reason(row.reason)}</p>
          <p className="text-label tabular-nums text-muted-foreground">{formatDateTime(row.createdAt, timezone)}</p>
          {row.note ? <p className="truncate text-label text-muted-foreground">{row.note}</p> : null}
          <RecordNumber value={row.recordNumber} />
        </div>
      ),
    },
    { key: 'credits', header: t('credits'), align: 'right', hideBelow: 'sm', cell: (row) => <span className="tabular-nums">{row.credits == null ? '-' : signed(row.credits)}</span> },
    { key: 'amount', header: t('amount'), align: 'right', cell: (row) => <span className={`whitespace-nowrap tabular-nums ${row.amountCdf < 0 ? textTones.problem : textTones.positive}`}>{formatCdf(row.amountCdf, language, 0)}</span> },
  ];
  const taskColumns: TableColumn<AssistantConsumptionTask>[] = [
    {
      key: 'status', header: t('status'),
      cell: (row) => (
        <div className="min-w-0">
          <StatusDot tone={statusToneFor(row.status)} label={labels.taskStatus(row.status)} />
          <p className="truncate text-label text-muted-foreground">{row.model ?? '-'}</p>
          <p className="text-label tabular-nums text-muted-foreground">{formatDateTime(row.createdAt, timezone)}</p>
        </div>
      ),
    },
    { key: 'tokens', header: t('tokensMonth'), align: 'right', hideBelow: 'sm', cell: (row) => <span className="tabular-nums">{number.format(row.inputTokens + row.outputTokens)}</span> },
    { key: 'cost', header: t('cost'), align: 'right', cell: (row) => <span className="whitespace-nowrap tabular-nums">{row.costCdf > 0 ? formatCdf(row.costCdf, language, 0) : t('noCharge')}</span> },
  ];

  return {
    labels, t, tab, setTab, loading, error, ledger, ledgerTotal, ledgerPage, setLedgerPage, tasks, taskTotal, taskPage, setTaskPage, pageSize: PAGE_SIZE, ledgerColumns, taskColumns,
    tabItems: [{ value: 'ledger', label: t('ledgerTab') }, { value: 'tasks', label: t('tasksTab') }],
  };
};

export type OwnerHistoryView = ReturnType<typeof useOwnerHistory>;
