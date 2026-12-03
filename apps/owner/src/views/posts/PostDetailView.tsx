import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Button, Section, Skeleton, UnderlineTabs } from '@mungini/ui-web';
import { AnalyticsOverview, AnalyticsSections, useAnalytics } from '@mungini/analytics';
import { PostNotificationsButton } from '@/components/notifications/PostNotificationsButton';
import PostDetailBody from '@/components/posts/PostDetailBody';
import { usePostAnalyticsTabs } from '@/hooks/analytics/usePostAnalyticsTabs';
import { usePostRecord } from '@/hooks/posts/usePostRecord';

export default function PostDetailView() {
  const record = usePostRecord();
  const { postId: offerId = '' } = useParams();
  const tabs = usePostAnalyticsTabs();
  const analytics = useAnalytics({ kind: 'offer', offerId }, tabs.tab === 'stats');
  const t = record.labels.translate;
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="flex items-center justify-between gap-2">
        <Button asChild variant="ghost" size="sm"><Link to="/posts"><ArrowLeft aria-hidden="true" />{t('backToPosts')}</Link></Button>
        <PostNotificationsButton />
      </div>
      {record.loading ? <Skeleton shape="block" aria-label={t('loading')} /> : null}
      {record.error && !record.post ? <p role="alert" className="text-body text-destructive">{record.error}</p> : null}
      {record.post ? (
        <Section title={record.labels.title(record.post) || record.labels.propertyName(record.post)}>
          <div className="flex flex-col gap-4">
            <UnderlineTabs items={tabs.items} value={tabs.tab} onChange={tabs.choose} ariaLabel={tabs.label} />
            {tabs.tab === 'details' ? <PostDetailBody post={record.post} record={record} /> : <div className="animate-rise"><AnalyticsOverview view={analytics} /></div>}
          </div>
        </Section>
      ) : null}
      {record.post && tabs.tab === 'stats' ? <AnalyticsSections view={analytics} /> : null}
    </div>
  );
}
