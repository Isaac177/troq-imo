import { Search, SearchX, Smartphone, Tags } from 'lucide-react';
import { EmptyState, Section, StatCard } from '@mungini/ui-web';
import DailyColumns from '@/components/insights/DailyColumns';
import DaysSelect from '@/components/insights/DaysSelect';
import InsightsPanel from '@/components/insights/InsightsPanel';
import KeyBars from '@/components/insights/KeyBars';
import { useSearchInsights } from '@/hooks/insights/useSearchInsights';

export default function SearchInsightsView() {
  const view = useSearchInsights();
  const t = view.t;
  if (!view.allowed) {
    return <Section title={t('search.title')}><EmptyState title={t('forbidden')} description={t('forbiddenHint')} /></Section>;
  }
  return (
    <Section title={t('search.title')} description={t('search.subtitle')} actions={<DaysSelect value={view.days} onChange={view.setDays} options={view.dayOptions} label={t('period')} />}>
      <div className="flex flex-col gap-6">
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        {view.cards ? (
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            <StatCard label={t('search.searches')} value={view.cards.searches} icon={<Search />} tone="count" />
            <StatCard label={t('search.devices')} value={view.cards.devices} icon={<Smartphone />} tone="people" />
            <StatCard label={t('search.distinct')} value={view.cards.distinctTerms} icon={<Tags />} tone="count" />
            <StatCard label={t('search.zeroRate')} value={view.cards.zeroRate} icon={<SearchX />} tone="problem" />
          </div>
        ) : null}
        {view.empty ? <EmptyState title={t('empty')} description={t('emptyHint')} icon={<Search />} /> : null}
        {view.daily.length > 0 ? <InsightsPanel title={t('search.perDay')}><DailyColumns rows={view.daily} labelEvery={view.labelEvery} /></InsightsPanel> : null}
        <div className="grid gap-6 lg:grid-cols-2">
          <InsightsPanel title={t('search.topTerms')}><KeyBars rows={view.terms} /></InsightsPanel>
          <InsightsPanel title={t('search.zeroTerms')}><KeyBars rows={view.zeroTerms} tone="bg-tone-problem" /></InsightsPanel>
        </div>
        {view.archived.length > 0 ? <InsightsPanel title={t('search.archived')}><KeyBars rows={view.archived} tone="bg-tone-attention" /></InsightsPanel> : null}
      </div>
    </Section>
  );
}
