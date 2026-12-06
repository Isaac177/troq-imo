import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { getRetention, runMaintenance, saveRetention } from '@/services/insights/insights.api';
import type { Maintenance, Retention } from '@/types/insights/insights';
import { useInsightsLabels } from './useInsightsLabels';

const CHOICES = [30, 60, 90, 180, 365, 730];

export const useRetention = () => {
  const { client, can } = useSession();
  const labels = useInsightsLabels();
  const t = labels.t;
  const allowed = can('data.purge');
  const [retention, setRetention] = useState<Retention | null>(null);
  const [result, setResult] = useState<Maintenance | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const response = await getRetention(client);
    if (response.data) setRetention(response.data);
  }, [client]);

  useEffect(() => {
    if (allowed) void load();
  }, [allowed, load]);

  const save = async (days: number) => {
    setBusy(true);
    setError(null);
    const response = await saveRetention(client, days);
    setBusy(false);
    if (response.data) setRetention(response.data);
    else setError(labels.error(response.error));
  };

  const maintain = async () => {
    setBusy(true);
    setError(null);
    const response = await runMaintenance(client);
    setBusy(false);
    if (response.data) {
      setResult(response.data);
      await load();
    } else setError(labels.error(response.error));
  };

  return {
    allowed,
    retention,
    busy,
    error,
    options: CHOICES.map((value) => ({ value: String(value), label: t('days', { count: value }) })),
    save,
    maintain,
    summary: result ? t('retention.done', { rolled: result.daysRolledUp, pruned: result.eventsPruned }) : null,
    t,
  };
};
