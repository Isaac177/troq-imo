import { useMemo } from 'react';
import { useAnalyticsBreakdowns } from './useAnalyticsBreakdowns';
import { RANGES, useAnalyticsData } from './useAnalyticsData';
import { useAnalyticsFormat } from './useAnalyticsFormat';
import { useAnalyticsKpis } from './useAnalyticsKpis';
import { ALL_OPTION, useAnalyticsChoices } from './useAnalyticsChoices';
import { useAnalyticsTips } from './useAnalyticsTips';
import type { AnalyticsLoaders, AnalyticsScope } from '../types/scope';

export const useAnalytics = (scope: AnalyticsScope, enabled = true, loaders?: AnalyticsLoaders) => {
  const source = useAnalyticsData(scope, enabled);
  const format = useAnalyticsFormat();
  const { data } = source;
  const choices = useAnalyticsChoices(loaders, scope.kind === 'owner' ? scope.ownerId : source.ownerId, format);
  const kpis = useAnalyticsKpis(data?.current, data?.previous, format);
  const breakdowns = useAnalyticsBreakdowns(data, format);
  const tips = useAnalyticsTips(data?.tips ?? [], format);
  const rangeOptions = useMemo(() => RANGES.map((range) => ({ value: String(range), label: format.translate(`ranges.d${range}`) })), [format]);
  const postOptions = useMemo(
    () => [{ value: ALL_OPTION, label: format.translate((scope.kind === 'owner' || scope.kind === 'platform') && !source.propertyId ? 'allPostsOwner' : 'allPosts') }, ...(data?.posts ?? []).map((post) => ({ value: post.offerId, label: `${format.pick(post.titleEn, post.titleFr)}` }))],
    [data, format],
  );
  const traffic = data ? data.current.impressions + data.current.views + data.current.contacts + data.current.inquiries : 0;

  return {
    ...source,
    format,
    kpis,
    breakdowns,
    tips,
    rangeOptions,
    postOptions,
    ownerOptions: choices.ownerOptions,
    propertyOptions: choices.propertyOptions,
    showOwnerFilter: scope.kind === 'platform',
    showPropertyFilter: scope.kind === 'owner' || (scope.kind === 'platform' && Boolean(source.ownerId)),
    showPostFilter: scope.kind !== 'offer' && (scope.kind === 'property' || Boolean(source.propertyId)),
    hasPosts: (data?.posts.length ?? 0) > 0,
    hasTraffic: traffic > 0,
    forbidden: source.errorCode === 'FORBIDDEN' || source.errorCode === 'PERMISSION_MISSING',
    period: data ? format.translate('period', { from: format.day(data.from), to: format.day(data.to) }) : '',
    previousLabel: format.translate('vsPrevious', { days: format.number(source.days) }),
    labels: {
      title: format.translate('title'),
      tabs: format.translate('tabsAria'),
      range: format.translate('rangeAria'),
      post: format.translate('postAria'),
      trend: format.translate('trendTitle'),
      trendEmpty: format.translate('trendEmpty'),
      funnel: format.translate('funnelTitle'),
      funnelHint: format.translate('funnelHint'),
      sources: format.translate('sourcesTitle'),
      devices: format.translate('devicesTitle'),
      hours: format.translate('hoursTitle'),
      hoursHint: format.translate('hoursHint'),
      weekdays: format.translate('weekdaysTitle'),
      posts: format.translate(scope.kind === 'owner' ? 'topPostsTitle' : 'postsTitle'),
      properties: format.translate('propertiesTitle'),
      owners: format.translate('ownersTitle'),
      ownerAria: format.translate('ownerFilterAria'),
      propertyAria: format.translate('propertyAria'),
      tips: format.translate('tipsTitle'),
      tipsEmpty: format.translate('tipsEmpty'),
      methodTitle: format.translate('methodTitle'),
      methodBody: format.translate('methodBody'),
      emptyTitle: format.translate('emptyTitle'),
      emptyBody: format.translate('emptyBody'),
      noPostsTitle: format.translate('noPostsTitle'),
      noPostsBody: format.translate('noPostsBody'),
      error: format.translate(source.errorCode === 'FORBIDDEN' || source.errorCode === 'PERMISSION_MISSING' ? 'forbidden' : 'error'),
      retry: format.translate('retry'),
      impressions: format.translate('series.impressions'),
      views: format.translate('series.views'),
      contacts: format.translate('series.contacts'),
      inquiries: format.translate('series.inquiries'),
    },
  };
};

export type AnalyticsPage = ReturnType<typeof useAnalytics>;
