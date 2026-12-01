import { Link } from 'react-router-dom';
import { Button, EmptyState, Section, Select } from '@mungini/ui-web';
import { AnalyticsOverview, AnalyticsSections, useAnalytics } from '@mungini/analytics';
import { useStatsOwner } from '@/hooks/analytics/useStatsOwner';

export default function StatsView() {
  const owner = useStatsOwner();
  const view = useAnalytics(owner.scope, true, owner.loaders);
  const t = view.format.translate;
  if (!owner.hasOwner) {
    return (
      <Section title={t('statsTitle')} description={t('statsSubtitle')}>
        <EmptyState title={t('noOwnerTitle')} action={<Button asChild variant="primary" size="sm"><Link to="/onboarding">{t('noOwnerAction')}</Link></Button>} />
      </Section>
    );
  }
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Section
        title={t('statsTitle')}
        description={t('statsSubtitle')}
        actions={owner.multiple ? <div className="w-[170px]"><Select options={owner.ownerOptions} value={owner.ownerId} onValueChange={owner.setOwnerId} ariaLabel={t('ownerAria')} /></div> : null}
      >
        <AnalyticsOverview view={view} />
      </Section>
      <AnalyticsSections view={view} />
    </div>
  );
}
