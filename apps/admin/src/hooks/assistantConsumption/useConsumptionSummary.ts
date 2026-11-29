import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { formatCdf, formatIsoDay } from '@mungini/utils';
import { useConsumptionLabels } from '@/hooks/assistantConsumption/useConsumptionLabels';
import { getConsumptionSummary } from '@/services/assistantCredits/consumption.api';
import type { AssistantConsumptionSummary } from '@/types/assistantCredits/assistantCredits';

export const useConsumptionSummary = (reloadToken: number) => {
  const labels = useConsumptionLabels();
  const t = labels.t;
  const { client, can, city } = useSession();
  const allowed = can('agent.consumption.read');
  const [summary, setSummary] = useState<AssistantConsumptionSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [metric, setMetric] = useState<'credits' | 'tasks'>('credits');

  useEffect(() => {
    if (!allowed) return;
    let active = true;
    setError(null);
    void getConsumptionSummary(client).then((result) => {
      if (!active) return;
      if (result.data) setSummary(result.data);
      else setError(labels.error(result.error));
    }).catch(() => undefined);
    return () => { active = false; };
  }, [client, allowed, city, reloadToken]);

  const days = summary?.days ?? [];
  const peak = Math.max(1, ...days.map((day) => (metric === 'credits' ? day.credits : day.tasks)));
  return {
    labels, allowed, error, summary, metric, setMetric,
    metricItems: [{ value: 'credits', label: t('chartCredits') }, { value: 'tasks', label: t('chartTasks') }],
    cdfCharged: summary ? formatCdf(summary.cdfCharged, labels.language, 0) : '',
    bars: days.map((day) => {
      const value = metric === 'credits' ? day.credits : day.tasks;
      return { key: day.day, value, percent: Math.round((value / peak) * 100), label: formatIsoDay(day.day), cdf: formatCdf(day.cdfCharged, labels.language, 0) };
    }),
  };
};

export type ConsumptionSummaryView = ReturnType<typeof useConsumptionSummary>;
