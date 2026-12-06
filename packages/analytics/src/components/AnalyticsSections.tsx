import { UnderlineTabs } from '@mungini/ui-web';
import { AdvicePanel, AudiencePanel, RankingsPanel, TrafficPanel } from './AnalyticsPanels';
import { useAnalyticsTabs } from '../hooks/useAnalyticsTabs';
import type { AnalyticsPage } from '../hooks/useAnalytics';

type Props = { view: AnalyticsPage; tabbed?: boolean };

export default function AnalyticsSections({ view, tabbed = false }: Props) {
  const tabs = useAnalyticsTabs(view);
  if (!view.data || !view.hasPosts) return null;
  if (!tabbed) {
    return (
      <div className="flex flex-col gap-4 md:gap-6">
        {view.hasTraffic ? (
          <>
            <TrafficPanel view={view} />
            <AudiencePanel view={view} />
            <RankingsPanel view={view} />
          </>
        ) : null}
        <AdvicePanel view={view} />
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <UnderlineTabs items={tabs.items} value={tabs.tab} onChange={tabs.choose} ariaLabel={tabs.label} />
      <div key={tabs.tab} className="animate-rise flex flex-col gap-4 md:gap-6">
        {tabs.tab === 'traffic' ? <TrafficPanel view={view} /> : null}
        {tabs.tab === 'audience' ? <AudiencePanel view={view} /> : null}
        {tabs.tab === 'rankings' ? <RankingsPanel view={view} /> : null}
        {tabs.tab === 'advice' ? <AdvicePanel view={view} /> : null}
      </div>
    </div>
  );
}
