import { getSearch } from '@/services/insights/insights.api';
import { daysChoices, labelEveryFor, toBars, toColumns } from '@/utils/insights/bars';
import { percent } from '@/utils/insights/format';
import { useInsightsData } from './useInsightsData';

export const useSearchInsights = () => {
  const base = useInsightsData(getSearch, 30);
  const t = base.t;
  const data = base.data;
  const totals = data?.totals;
  return {
    ...base,
    dayOptions: daysChoices.map((value) => ({ value: String(value), label: t('days', { count: value }) })),
    cards: totals ? { searches: totals.searches, devices: totals.devices, distinctTerms: totals.distinctTerms, zeroRate: percent(totals.zeroResults, totals.searches) } : null,
    daily: toColumns(data?.daily ?? [], (item) => item.searches),
    labelEvery: labelEveryFor(data?.daily.length ?? 0),
    terms: toBars(data?.terms ?? [], (item) => item.searches ?? 0, (item) => item.key, (item) => `${item.searches ?? 0} / ${item.devices ?? 0}`),
    zeroTerms: toBars(data?.zeroResultTerms ?? [], (item) => item.searches ?? 0, (item) => item.key),
    archived: toBars(data?.archivedTerms ?? [], (item) => item.searches ?? 0, (item) => item.key),
    empty: !base.loading && totals !== undefined && totals.searches === 0 && (data?.archivedTerms.length ?? 0) === 0,
  };
};
