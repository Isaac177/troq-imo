import { SegmentedControl, Section, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { ConsumptionSummaryView } from '@/hooks/assistantConsumption/useConsumptionSummary';

type Props = { view: ConsumptionSummaryView };

export default function ConsumptionChart({ view }: Props) {
  const t = view.labels.t;
  if (!view.summary) return null;
  return (
    <Section
      title={t('chartTitle')}
      actions={<SegmentedControl size="sm" ariaLabel={t('chartMetric')} items={view.metricItems} value={view.metric} onChange={(value) => view.setMetric(value === 'tasks' ? 'tasks' : 'credits')} />}
    >
      <ul className={cn('flex h-32 items-end gap-0.5 sm:gap-1', view.metric === 'credits' ? textTones.attention : textTones.count)} aria-label={t('chartTitle')}>
        {view.bars.map((bar) => (
          <li key={bar.key} className="flex h-full min-w-0 flex-1 items-end" title={`${bar.label}: ${bar.value}${view.metric === 'credits' ? ` (${bar.cdf})` : ''}`}>
            <span className="block w-full rounded-t-sm bg-current opacity-80 transition-all duration-300 ease-in-out" style={{ height: `${Math.max(bar.percent, bar.value > 0 ? 4 : 1)}%` }} />
          </li>
        ))}
      </ul>
      <div className="flex justify-between text-micro tabular-nums text-muted-foreground">
        <span>{view.bars[0]?.label}</span>
        <span>{view.bars[view.bars.length - 1]?.label}</span>
      </div>
    </Section>
  );
}
