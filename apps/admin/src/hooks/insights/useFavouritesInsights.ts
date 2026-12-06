import { getFavourites } from '@/services/insights/insights.api';
import { daysChoices, labelEveryFor, toBars, toColumns } from '@/utils/insights/bars';
import { useInsightsData } from './useInsightsData';

export const useFavouritesInsights = () => {
  const base = useInsightsData(getFavourites, 30);
  const t = base.t;
  const data = base.data;
  return {
    ...base,
    dayOptions: daysChoices.map((value) => ({ value: String(value), label: t('days', { count: value }) })),
    totals: data?.totals ?? null,
    daily: toColumns(data?.daily ?? [], (item) => item.added),
    labelEvery: labelEveryFor(data?.daily.length ?? 0),
    topListings: toBars((data?.topListings ?? []).map((item) => ({ ...item, key: item.id })), (item) => item.favourites ?? 0, (item) => `${item.recordNumber} ${item.title}`, (item) => `${item.favourites ?? 0} / ${item.views ?? 0}`),
    topViewed: toBars((data?.topViewed ?? []).map((item) => ({ ...item, key: item.id })), (item) => item.views ?? 0, (item) => `${item.recordNumber} ${item.title}`, (item) => `${item.views ?? 0} / ${item.devices ?? 0}`),
    topUsers: toBars((data?.topUsers ?? []).map((item) => ({ ...item, key: item.userId })), (item) => item.favourites, (item) => item.name ?? item.userId),
    empty: !base.loading && data !== null && data.totals.favourites === 0 && data.totals.views === 0,
  };
};
