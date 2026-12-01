import type { AnalyticsFormat } from './useAnalyticsFormat';
import type { AnalyticsBucket, AnalyticsTotals, BarItem, ColumnItem } from '../types/analytics';

const share = (part: number, whole: number) => (whole > 0 ? part / whole : 0);

const bars = (buckets: AnalyticsBucket[], prefix: string, format: AnalyticsFormat): BarItem[] => {
  const total = buckets.reduce((sum, bucket) => sum + bucket.count, 0);
  return buckets.map((bucket) => ({
    key: bucket.key,
    label: format.lookup(prefix, bucket.key),
    value: bucket.count,
    share: share(bucket.count, total),
    display: `${format.number(bucket.count)} · ${format.percent(share(bucket.count, total))}`,
  }));
};

const columns = (buckets: AnalyticsBucket[], keys: string[], label: (key: string) => string, format: AnalyticsFormat): ColumnItem[] => {
  const counts = new Map(buckets.map((bucket) => [bucket.key, bucket.count]));
  const peak = Math.max(0, ...counts.values());
  return keys.map((key) => {
    const value = counts.get(key) ?? 0;
    return { key, label: label(key), value, display: format.number(value), active: peak > 0 && value === peak };
  });
};

const funnel = (current: AnalyticsTotals, format: AnalyticsFormat): BarItem[] => {
  const steps = [
    { key: 'impressions', value: current.impressions },
    { key: 'views', value: current.views },
    { key: 'engaged', value: current.engaged },
    { key: 'reached', value: current.contacts + current.inquiries },
  ];
  const top = Math.max(1, ...steps.map((step) => step.value));
  return steps.map((step, index) => {
    const before = index === 0 ? 0 : (steps[index - 1]?.value ?? 0);
    return {
      key: step.key,
      label: format.translate(`funnel.${step.key}`),
      value: step.value,
      share: step.value / top,
      display: format.number(step.value),
      hint: index === 0 || before === 0 ? undefined : format.translate('funnelRate', { value: format.percent(Math.min(1, step.value / before)) }),
    };
  });
};

const HOURS = Array.from({ length: 24 }, (_, index) => String(index));
const WEEKDAYS = ['1', '2', '3', '4', '5', '6', '7'];

export const useAnalyticsBreakdowns = (
  data: { current: AnalyticsTotals; sources: AnalyticsBucket[]; devices: AnalyticsBucket[]; hours: AnalyticsBucket[]; weekdays: AnalyticsBucket[] } | null,
  format: AnalyticsFormat,
) => ({
  funnel: data ? funnel(data.current, format) : [],
  sources: data ? bars(data.sources, 'sources', format) : [],
  devices: data ? bars(data.devices, 'devices', format) : [],
  hours: data ? columns(data.hours, HOURS, (key) => key.padStart(2, '0'), format) : [],
  weekdays: data ? columns(data.weekdays, WEEKDAYS, (key) => format.translate(`weekdays.${key}`), format) : [],
});
