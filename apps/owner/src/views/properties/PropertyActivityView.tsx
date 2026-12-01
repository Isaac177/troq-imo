import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Button, Section, UnderlineTabs } from '@mungini/ui-web';
import { AnalyticsOverview, AnalyticsSections, useAnalytics } from '@mungini/analytics';
import PropertyChangeLog from '@/components/properties/PropertyChangeLog';
import { usePropertyAnalyticsTabs } from '@/hooks/analytics/usePropertyAnalyticsTabs';
import { usePropertyActivity } from '@/hooks/properties/usePropertyActivity';

export default function PropertyActivityView() {
  const tabs = usePropertyAnalyticsTabs();
  const { propertyId = '' } = useParams();
  const analytics = useAnalytics({ kind: 'property', propertyId });
  const activity = usePropertyActivity();
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Button asChild variant="ghost" size="sm" className="self-start"><Link to={activity.propertyHref}><ArrowLeft aria-hidden="true" />{activity.labels.back}</Link></Button>
      <Section title={tabs.labels.title}>
        <div className="flex flex-col gap-4">
          <UnderlineTabs items={tabs.items} value={tabs.tab} onChange={tabs.choose} ariaLabel={tabs.labels.tabs} />
          {tabs.tab === 'analytics' ? <div className="animate-rise"><AnalyticsOverview view={analytics} /></div> : <PropertyChangeLog />}
        </div>
      </Section>
      {tabs.tab === 'analytics' ? <AnalyticsSections view={analytics} /> : null}
    </div>
  );
}
