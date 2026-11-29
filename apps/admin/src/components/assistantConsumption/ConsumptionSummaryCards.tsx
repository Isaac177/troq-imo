import { Activity, Banknote, Coins, Gift, ListChecks, TriangleAlert, Undo2, Zap } from 'lucide-react';
import { StatCard } from '@mungini/ui-web';
import type { ConsumptionSummaryView } from '@/hooks/assistantConsumption/useConsumptionSummary';

type Props = { view: ConsumptionSummaryView };

export default function ConsumptionSummaryCards({ view }: Props) {
  const t = view.labels.t;
  const summary = view.summary;
  if (!summary) return null;
  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
      <StatCard label={t('creditsSold')} value={summary.creditsSold} icon={<Coins />} tone="positive" />
      <StatCard label={t('creditsConsumed')} value={summary.creditsConsumed} icon={<Activity />} tone="attention" />
      <StatCard label={t('cdfCharged')} value={view.cdfCharged} icon={<Banknote />} tone="positive" />
      <StatCard label={t('tokens')} value={summary.tokens} icon={<Zap />} tone="count" />
      <StatCard label={t('tasks')} value={summary.tasks} icon={<ListChecks />} tone="count" />
      <StatCard label={t('failedTasks')} value={summary.failedTasks} icon={<TriangleAlert />} tone="problem" />
      <StatCard label={t('creditsGranted')} value={summary.creditsGranted} icon={<Gift />} tone="people" />
      <StatCard label={t('creditsRemoved')} value={summary.creditsRemoved} icon={<Undo2 />} tone="problem" />
    </div>
  );
}
