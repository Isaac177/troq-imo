import { getVisitors } from '@/services/insights/insights.api';
import { daysChoices, labelEveryFor, toBars, toColumns } from '@/utils/insights/bars';
import { formatDuration, percent } from '@/utils/insights/format';
import { useInsightsData } from './useInsightsData';

export const useVisitors = () => {
  const base = useInsightsData(getVisitors, 30);
  const t = base.t;
  const data = base.data;
  const totals = data?.totals;
  const key = (group: string, value: string) => (t(`${group}.${value}`) === `${group}.${value}` ? value : t(`${group}.${value}`));
  return {
    ...base,
    cards: totals
      ? {
          activeDevices: totals.activeDevices,
          sessions: totals.sessions,
          screenViews: totals.screenViews,
          events: totals.events,
          newDevices: totals.newDevices,
          linked: percent(totals.linkedDevices, totals.totalDevices),
          avgSession: formatDuration(totals.avgSessionSeconds),
          totalDevices: totals.totalDevices,
        }
      : null,
    dayOptions: daysChoices.map((value) => ({ value: String(value), label: t('days', { count: value }) })),
    daily: toColumns(data?.daily ?? [], (item) => item.events),
    dailyDevices: toColumns(data?.daily ?? [], (item) => item.devices),
    labelEvery: labelEveryFor(data?.daily.length ?? 0),
    platforms: toBars(data?.platforms ?? [], (item) => item.devices ?? 0, (item) => key('platforms', item.key)),
    deviceKinds: toBars(data?.deviceKinds ?? [], (item) => item.devices ?? 0, (item) => key('deviceKinds', item.key)),
    locales: toBars(data?.locales ?? [], (item) => item.devices ?? 0, (item) => item.key),
    versions: toBars(data?.versions ?? [], (item) => item.devices ?? 0, (item) => item.key),
    screens: toBars(data?.topScreens ?? [], (item) => item.views ?? 0, (item) => item.key, (item) => `${item.views ?? 0} / ${item.devices ?? 0}`),
    empty: !base.loading && totals !== undefined && totals.events === 0,
  };
};
