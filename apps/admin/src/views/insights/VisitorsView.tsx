import { Activity, Eye, MonitorSmartphone, Smartphone, Timer, UserCheck, UserPlus, Users } from 'lucide-react';
import { EmptyState, Section, StatCard } from '@mungini/ui-web';
import DailyColumns from '@/components/insights/DailyColumns';
import DaysSelect from '@/components/insights/DaysSelect';
import InsightsPanel from '@/components/insights/InsightsPanel';
import KeyBars from '@/components/insights/KeyBars';
import RetentionPanel from '@/components/insights/RetentionPanel';
import { useVisitors } from '@/hooks/insights/useVisitors';

export default function VisitorsView() {
  const view = useVisitors();
  const t = view.t;
  if (!view.allowed) {
    return <Section title={t('visitors.title')}><EmptyState title={t('forbidden')} description={t('forbiddenHint')} /></Section>;
  }
  const cards = view.cards;
  return (
    <Section
      title={t('visitors.title')}
      description={t('visitors.subtitle')}
      actions={<DaysSelect value={view.days} onChange={view.setDays} options={view.dayOptions} label={t('period')} />}
    >
      <div className="flex flex-col gap-6">
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        {cards ? (
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            <StatCard label={t('cards.activeDevices')} value={cards.activeDevices} icon={<Smartphone />} tone="people" />
            <StatCard label={t('cards.sessions')} value={cards.sessions} icon={<Users />} tone="count" />
            <StatCard label={t('cards.screenViews')} value={cards.screenViews} icon={<Eye />} tone="count" />
            <StatCard label={t('cards.events')} value={cards.events} icon={<Activity />} tone="count" />
            <StatCard label={t('cards.newDevices')} value={cards.newDevices} icon={<UserPlus />} tone="positive" />
            <StatCard label={t('cards.totalDevices')} value={cards.totalDevices} icon={<MonitorSmartphone />} tone="count" />
            <StatCard label={t('cards.linked')} value={cards.linked} icon={<UserCheck />} tone="people" />
            <StatCard label={t('cards.avgSession')} value={cards.avgSession} icon={<Timer />} tone="attention" />
          </div>
        ) : null}
        {view.empty ? <EmptyState title={t('empty')} description={t('emptyHint')} icon={<Activity />} /> : null}
        {view.daily.length > 0 ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <InsightsPanel title={t('visitors.eventsPerDay')}><DailyColumns rows={view.daily} labelEvery={view.labelEvery} /></InsightsPanel>
            <InsightsPanel title={t('visitors.devicesPerDay')}><DailyColumns rows={view.dailyDevices} labelEvery={view.labelEvery} /></InsightsPanel>
          </div>
        ) : null}
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <InsightsPanel title={t('visitors.platforms')}><KeyBars rows={view.platforms} /></InsightsPanel>
          <InsightsPanel title={t('visitors.deviceKinds')}><KeyBars rows={view.deviceKinds} tone="bg-tone-people" /></InsightsPanel>
          <InsightsPanel title={t('visitors.locales')}><KeyBars rows={view.locales} tone="bg-tone-positive" /></InsightsPanel>
          <InsightsPanel title={t('visitors.versions')}><KeyBars rows={view.versions} tone="bg-tone-attention" /></InsightsPanel>
          <InsightsPanel title={t('visitors.screens')}><KeyBars rows={view.screens} /></InsightsPanel>
        </div>
        <RetentionPanel />
      </div>
    </Section>
  );
}
