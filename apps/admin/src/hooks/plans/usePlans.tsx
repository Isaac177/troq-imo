import { cn, Num } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { Layers, Pencil } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, StatusDot, type TableColumn } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { formatCdf, formatNumber } from '@mungini/utils';
import { listPlans } from '@/services/plans/plans.api';
import type { Plan } from '@/types/plans/plans';
import { usePlanLabels } from '@/hooks/plans/usePlanLabels';

const PAGE_SIZE = 10;
const STATUSES = ['ACTIVE', 'ARCHIVED'];

export type PlansView = ReturnType<typeof usePlans>;

export const usePlans = () => {
  const labels = usePlanLabels();
  const { client, city } = useSession();
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Plan[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editing, setEditing] = useState<Plan | null>(null);
  const [creating, setCreating] = useState(false);
  const [limitsPlan, setLimitsPlan] = useState<Plan | null>(null);
  const [reload, setReload] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const wanted = useRef<string | null>(null);

  useEffect(() => {
    const incoming = location.state as { edit?: string } | null;
    if (!incoming?.edit) return;
    wanted.current = incoming.edit;
    setStatus('all');
    navigate(location.pathname, { replace: true, state: null });
  }, [location, navigate]);

  useEffect(() => {
    setPage(1);
  }, [status]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void listPlans(client, status === 'all' ? '' : status, page, PAGE_SIZE).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error || !result.data) {
        setError(labels.error(result.error));
        setRows([]);
        setTotal(0);
        return;
      }
      setRows(result.data.items);
      setTotal(result.data.total);
      const target = result.data.items.find((item) => item.id === wanted.current);
      if (target) {
        wanted.current = null;
        setEditing(target);
      }
    });
    return () => {
      active = false;
    };
  }, [client, city, status, page, reload]);

  const columns: TableColumn<Plan>[] = [
    {
      key: 'name',
      header: labels.t('name'),
      cell: (row) => (
        <div className="min-w-0">
          <p className={cn(textTones.identity, 'truncate font-medium')}>{labels.planName(row)}{row.isFree ? ` (${labels.t('free')})` : ''}</p>
          <p className="truncate text-label text-muted-foreground">{row.code}</p>
        </div>
      ),
    },
    { key: 'limit', header: labels.t('limit'), align: 'right', cell: (row) => <span className="tabular-nums"><Num value={row.activeOfferLimit} /></span> },
    { key: 'price', header: labels.t('price'), align: 'right', hideBelow: 'sm', cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatCdf(row.priceCdf, labels.language, 0)}</span> },
    { key: 'period', header: labels.t('period'), align: 'right', hideBelow: 'md', cell: (row) => <span className="tabular-nums">{row.periodDays ? `${formatNumber(row.periodDays, labels.language)} ${labels.t('days')}` : '-'}</span> },
    { key: 'status', header: labels.t('status'), hideBelow: 'sm', cell: (row) => <StatusDot tone={row.status === 'ACTIVE' ? 'success' : 'muted'} label={labels.planStatus(row.status)} /> },
    {
      key: 'edit',
      header: '',
      headerHidden: true,
      align: 'right',
      cell: (row) => (
        <div className="flex justify-end gap-2" onClick={(event) => event.stopPropagation()}>
          <Button size="sm" variant="outline" icon={<Layers />} collapseLabel aria-label={labels.t('categoryLimits')} title={labels.t('categoryLimits')} onClick={() => setLimitsPlan(row)}>{labels.t('categoryLimits')}</Button>
          <Button size="sm" variant="outline" icon={<Pencil />} collapseLabel aria-label={labels.t('editPlan')} title={labels.t('editPlan')} onClick={() => setEditing(row)}>{labels.t('editPlan')}</Button>
        </div>
      ),
    },
  ];

  return {
    labels,
    status,
    setStatus,
    statusOptions: [{ value: 'all', label: labels.t('allStatuses') }, ...STATUSES.map((value) => ({ value, label: labels.planStatus(value) }))],
    rows,
    total,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    loading,
    error,
    notice,
    columns,
    open: (plan: Plan) => navigate(`/plans/${plan.id}`),
    editing,
    creating,
    limitsPlan,
    closeLimits: () => setLimitsPlan(null),
    onLimitsSaved: () => {
      setLimitsPlan(null);
      setReload((value) => value + 1);
    },
    startCreate: () => setCreating(true),
    closeForm: () => {
      setEditing(null);
      setCreating(false);
    },
    onSaved: () => {
      setEditing(null);
      setCreating(false);
      setNotice(labels.t('saved'));
      setReload((value) => value + 1);
    },
  };
};
