import { AnalyticsOverview, AnalyticsSections, useAnalytics } from '@mungini/analytics';
import { Section } from '@mungini/ui-web';
import { useAdminStats } from '@/hooks/stats/useAdminStats';

export default function StatsView() {
  const stats = useAdminStats();
  const view = useAnalytics(stats.scope, true, stats.loaders);
  const t = view.format.translate;
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Section title={t('statsTitle')} description={t('platformSubtitle')}>
        <AnalyticsOverview view={view} />
      </Section>
      <AnalyticsSections view={view} tabbed />
    </div>
  );
}
