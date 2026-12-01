import { EmptyState, Skeleton } from '@mungini/ui-web';
import { Button } from '@mungini/ui-web';
import AnalyticsKpiGrid from './AnalyticsKpiGrid';
import AnalyticsToolbar from './AnalyticsToolbar';
import type { AnalyticsPage } from '../hooks/useAnalytics';

export default function AnalyticsOverview({ view }: { view: AnalyticsPage }) {
  const unavailable = !view.data;
  return (
    <div className="flex flex-col gap-4">
      {view.data ? <AnalyticsToolbar view={view} /> : null}
      {view.errorCode ? (
        <div className="flex flex-wrap items-center gap-3">
          <p role="alert" className="text-label text-destructive">{view.labels.error}</p>
          {!view.forbidden ? <Button variant="outline" size="sm" onClick={view.retry}>{view.labels.retry}</Button> : null}
        </div>
      ) : null}
      {view.loading && unavailable ? <Skeleton shape="block" className="h-32" /> : null}
      {view.data && !view.hasPosts ? <EmptyState title={view.labels.noPostsTitle} description={view.labels.noPostsBody} /> : null}
      {view.data && view.hasPosts ? <AnalyticsKpiGrid items={view.kpis.headline} caption={view.previousLabel} /> : null}
      {view.data && view.hasPosts && !view.hasTraffic ? <EmptyState title={view.labels.emptyTitle} description={view.labels.emptyBody} /> : null}
    </div>
  );
}
