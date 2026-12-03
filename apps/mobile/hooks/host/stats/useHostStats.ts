import { useEffect, useMemo, useState } from 'react';
import { useAnalyticsBreakdowns, useAnalyticsFormat, useAnalyticsKpis, useAnalyticsTips, type AnalyticsData, type AnalyticsRange } from '@mungini/analytics/native';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { getAnalytics } from '@/services/host/overview.api';

const ranges: AnalyticsRange[] = [7, 14, 30, 90];

export const useHostStats = (ownerId: string, offerId?: string) => {
  const { client } = useSession();
  const format = useAnalyticsFormat();
  const { t: tHost } = useTranslation('mobileHost');
  const [days, setDays] = useState<AnalyticsRange>(30);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [key, setKey] = useState(0);

  useEffect(() => {
    let live = true;
    setState('loading');
    void getAnalytics(client, ownerId, days, offerId).then((result) => {
      if (!live) return;
      setData(result.data);
      setState(result.data ? 'ready' : 'error');
    });
    return () => {
      live = false;
    };
  }, [client, ownerId, days, offerId, key]);

  const kpis = useAnalyticsKpis(data?.current, data?.previous, format);
  const breakdowns = useAnalyticsBreakdowns(data, format);
  const tips = useAnalyticsTips(data?.tips ?? [], format);
  const t = format.translate;
  const traffic = data ? data.current.impressions + data.current.views + data.current.contacts + data.current.inquiries : 0;

  const posts = useMemo(
    () => (data?.posts ?? []).slice(0, 5).map((post) => ({ id: post.offerId, title: format.pick(post.titleEn, post.titleFr), views: format.number(post.views), contacts: format.number(post.contacts + post.inquiries) })),
    [data, format],
  );

  return {
    state,
    days,
    reload: () => setKey((value) => value + 1),
    data,
    format,
    kpis,
    breakdowns,
    tips,
    posts,
    hasTraffic: traffic > 0,
    previousLabel: data ? t('vsPrevious', { days: format.number(days) }) : '',
    rangeItems: ranges.map((range) => ({ value: range, label: `${range} ${tHost('module.days')}` })),
    setDays,
    labels: {
      trend: t('trendTitle'),
      trendEmpty: t('trendEmpty'),
      funnel: t('funnelTitle'),
      funnelHint: t('funnelHint'),
      sources: t('sourcesTitle'),
      devices: t('devicesTitle'),
      hours: t('hoursTitle'),
      hoursHint: t('hoursHint'),
      weekdays: t('weekdaysTitle'),
      quality: t('qualityTitle'),
      tips: t('tipsTitle'),
      tipsEmpty: t('tipsEmpty'),
      topPosts: t('topPostsTitle'),
      emptyTitle: t('emptyTitle'),
      emptyBody: t('emptyBody'),
      noPostsTitle: t('noPostsTitle'),
      impressions: t('series.impressions'),
      views: t('series.views'),
      error: t('error'),
      retry: t('retry'),
    },
  };
};
