import { Activity, MonitorSmartphone, RefreshCw, Zap } from 'lucide-react';
import { Button, Checkbox, EmptyState, PagedTable, Section, StatCard } from '@mungini/ui-web';
import DailyColumns from '@/components/insights/DailyColumns';
import InsightsPanel from '@/components/insights/InsightsPanel';
import KeyBars from '@/components/insights/KeyBars';
import RecentEvents from '@/components/insights/RecentEvents';
import { useLiveInsights } from '@/hooks/insights/useLiveInsights';

export default function LiveView() {
  const view = useLiveInsights();
  const t = view.t;
  if (!view.allowed) {
    return <Section title={t('live.title')}><EmptyState title={t('forbidden')} description={t('forbiddenHint')} /></Section>;
  }
  const data = view.data;
  return (
    <Section
      title={t('live.title')}
      description={t('live.subtitle')}
      actions={<Button variant="outline" icon={<RefreshCw />} collapseLabel aria-label={t('refresh')} title={t('refresh')} onClick={view.reload}>{t('refresh')}</Button>}
    >
      <div className="flex flex-col gap-6">
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        {data ? (
          <div className="grid grid-cols-3 gap-2">
            <StatCard label={t('live.activeSessions')} value={data.activeSessions} icon={<Activity />} tone="positive" />
            <StatCard label={t('live.activeDevices')} value={data.activeDevices} icon={<MonitorSmartphone />} tone="people" />
            <StatCard label={t('live.eventsLastHour')} value={data.eventsLastHour} icon={<Zap />} tone="count" />
          </div>
        ) : null}
        <div className="grid gap-6 lg:grid-cols-2">
          <InsightsPanel title={t('live.last30')}><DailyColumns rows={view.minutes} labelEvery={5} /></InsightsPanel>
          <InsightsPanel title={t('live.activeScreens')}>
            {view.screens.length > 0 ? <KeyBars rows={view.screens} tone="bg-tone-people" /> : <p className="text-label text-muted-foreground">{t('live.nobody')}</p>}
          </InsightsPanel>
        </div>
        <InsightsPanel title={t('live.recent')}>
          {view.recent.length > 0 ? <RecentEvents events={view.recent} timezone={view.timezone} t={t} /> : <p className="text-label text-muted-foreground">{t('empty')}</p>}
        </InsightsPanel>
        <InsightsPanel title={t('sessions.title')}>
          <Checkbox checked={view.onlyActive} onCheckedChange={() => view.setOnlyActive(!view.onlyActive)} label={t('sessions.onlyLive')} />
          <PagedTable
            rows={view.table.rows}
            columns={view.table.columns}
            getRowId={(row) => row.id}
            page={view.table.page}
            pageSize={view.table.pageSize}
            total={view.table.total}
            onPageChange={view.table.setPage}
            ariaLabel={t('sessions.title')}
            loading={view.table.loading}
            error={view.table.error}
            emptyState={<EmptyState title={t('empty')} description={t('emptyHint')} icon={<Activity />} />}
          />
        </InsightsPanel>
      </div>
    </Section>
  );
}
