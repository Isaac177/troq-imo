import { Eye, Heart, HeartOff, Layers, Smartphone } from 'lucide-react';
import { EmptyState, Section, StatCard } from '@mungini/ui-web';
import DailyColumns from '@/components/insights/DailyColumns';
import DaysSelect from '@/components/insights/DaysSelect';
import InsightsPanel from '@/components/insights/InsightsPanel';
import KeyBars from '@/components/insights/KeyBars';
import { useFavouritesInsights } from '@/hooks/insights/useFavouritesInsights';

export default function FavouritesInsightsView() {
  const view = useFavouritesInsights();
  const t = view.t;
  if (!view.allowed) {
    return <Section title={t('favourites.title')}><EmptyState title={t('forbidden')} description={t('forbiddenHint')} /></Section>;
  }
  const totals = view.totals;
  return (
    <Section title={t('favourites.title')} description={t('favourites.subtitle')} actions={<DaysSelect value={view.days} onChange={view.setDays} options={view.dayOptions} label={t('period')} />}>
      <div className="flex flex-col gap-6">
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        {totals ? (
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-5">
            <StatCard label={t('favourites.total')} value={totals.favourites} icon={<Heart />} tone="people" />
            <StatCard label={t('favourites.devices')} value={totals.devices} icon={<Smartphone />} tone="count" />
            <StatCard label={t('favourites.listings')} value={totals.listings} icon={<Layers />} tone="count" />
            <StatCard label={t('favourites.added')} value={totals.addedInWindow} icon={<Heart />} tone="positive" />
            <StatCard label={t('favourites.removed')} value={totals.removedInWindow} icon={<HeartOff />} tone="attention" />
          </div>
        ) : null}
        {view.empty ? <EmptyState title={t('empty')} description={t('emptyHint')} icon={<Eye />} /> : null}
        {view.daily.length > 0 ? <InsightsPanel title={t('favourites.perDay')}><DailyColumns rows={view.daily} labelEvery={view.labelEvery} /></InsightsPanel> : null}
        <div className="grid gap-6 lg:grid-cols-2">
          <InsightsPanel title={t('favourites.topListings')}><KeyBars rows={view.topListings} tone="bg-tone-people" /></InsightsPanel>
          <InsightsPanel title={t('favourites.topViewed')}><KeyBars rows={view.topViewed} /></InsightsPanel>
          <InsightsPanel title={t('favourites.topUsers')}><KeyBars rows={view.topUsers} tone="bg-tone-positive" /></InsightsPanel>
        </div>
      </div>
    </Section>
  );
}
