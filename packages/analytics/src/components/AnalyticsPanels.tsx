import { Section } from '@mungini/ui-web';
import AnalyticsOwners from './AnalyticsOwners';
import AnalyticsProperties from './AnalyticsProperties';
import AnalyticsPosts from './AnalyticsPosts';
import AnalyticsTips from './AnalyticsTips';
import AnalyticsTrend from './AnalyticsTrend';
import BarList from './BarList';
import ColumnChart from './ColumnChart';
import AnalyticsQuality from './AnalyticsQuality';
import type { AnalyticsPage } from '../hooks/useAnalytics';

type Props = { view: AnalyticsPage };

export function TrafficPanel({ view }: Props) {
  const data = view.data;
  if (!data) return null;
  const labels = view.labels;
  return (
    <>
      <Section title={labels.trend}>
        <AnalyticsTrend series={data.series} format={view.format} labels={{ impressions: labels.impressions, views: labels.views, contacts: labels.contacts, inquiries: labels.inquiries, aria: labels.trend }} />
      </Section>
      <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-2">
        <Section title={labels.funnel} description={labels.funnelHint}>
          <BarList items={view.breakdowns.funnel} />
        </Section>
        <Section title={labels.sources}>
          <div className="flex flex-col gap-5">
            <BarList items={view.breakdowns.sources} tone="bg-tone-place" />
            <div className="flex flex-col gap-3">
              <h3 className="text-body font-semibold text-foreground">{labels.devices}</h3>
              <BarList items={view.breakdowns.devices} tone="bg-tone-people" />
            </div>
          </div>
        </Section>
      </div>
    </>
  );
}

export function AudiencePanel({ view }: Props) {
  const labels = view.labels;
  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-2">
        <Section title={labels.hours} description={labels.hoursHint}>
          <ColumnChart items={view.breakdowns.hours} labelEvery={3} />
        </Section>
        <Section title={labels.weekdays}>
          <ColumnChart items={view.breakdowns.weekdays} />
        </Section>
      </div>
      <Section title={view.format.translate('qualityTitle')}>
        <AnalyticsQuality items={view.kpis.quality} />
      </Section>
    </>
  );
}

export function RankingsPanel({ view }: Props) {
  const data = view.data;
  if (!data) return null;
  const labels = view.labels;
  return (
    <>
      {data.owners.length > 1 ? <Section title={labels.owners}><AnalyticsOwners view={view} /></Section> : null}
      {data.properties.length > 1 ? <Section title={labels.properties}><AnalyticsProperties view={view} /></Section> : null}
      {data.posts.length > 1 ? <Section title={labels.posts}><AnalyticsPosts view={view} /></Section> : null}
    </>
  );
}

export function AdvicePanel({ view }: Props) {
  const labels = view.labels;
  return (
    <>
      <Section title={labels.tips}>
        <AnalyticsTips items={view.tips} empty={labels.tipsEmpty} />
      </Section>
      <Section title={labels.methodTitle}>
        <p className="text-body text-muted-foreground">{labels.methodBody}</p>
      </Section>
    </>
  );
}
