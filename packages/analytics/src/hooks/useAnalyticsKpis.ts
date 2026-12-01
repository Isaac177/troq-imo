import type { AnalyticsFormat } from './useAnalyticsFormat';
import type { AnalyticsTotals, KpiItem } from '../types/analytics';

const ratio = (part: number, whole: number) => (whole > 0 ? part / whole : 0);

type Definition = { key: string; value: (totals: AnalyticsTotals) => number; show: (value: number, format: AnalyticsFormat) => string; inverse?: boolean };

const definitions: Definition[] = [
  { key: 'views', value: (totals) => totals.views, show: (value, format) => format.number(value) },
  { key: 'visitors', value: (totals) => totals.visitors, show: (value, format) => format.number(value) },
  { key: 'avgTime', value: (totals) => totals.avgDwellSeconds, show: (value, format) => format.duration(value) },
  { key: 'engaged', value: (totals) => totals.engaged, show: (value, format) => format.number(value) },
  { key: 'contacts', value: (totals) => totals.contacts, show: (value, format) => format.number(value) },
  { key: 'inquiries', value: (totals) => totals.inquiries, show: (value, format) => format.number(value) },
  { key: 'conversion', value: (totals) => ratio(totals.contacts + totals.inquiries, totals.views), show: (value, format) => format.percent(value) },
  { key: 'clickRate', value: (totals) => ratio(totals.clicked, totals.impressions), show: (value, format) => format.percent(value) },
];

const quality: Definition[] = [
  { key: 'impressions', value: (totals) => totals.impressions, show: (value, format) => format.number(value) },
  { key: 'returning', value: (totals) => ratio(totals.returningVisitors, totals.visitors), show: (value, format) => format.percent(value) },
  { key: 'bounce', value: (totals) => ratio(totals.bounced, totals.views), show: (value, format) => format.percent(value), inverse: true },
  { key: 'depth', value: (totals) => totals.avgScrollDepth / 100, show: (value, format) => format.percent(value) },
  { key: 'photos', value: (totals) => totals.avgPhotosSeen, show: (value, format) => format.number(value, 1) },
];

const change = (current: number, previous: number, format: AnalyticsFormat, inverse: boolean): Pick<KpiItem, 'delta' | 'tone' | 'direction'> => {
  if (previous === 0 && current === 0) return { delta: '', tone: 'flat', direction: 'flat' };
  if (previous === 0) return { delta: format.translate('new'), tone: inverse ? 'down' : 'up', direction: 'up' };
  const shift = (current - previous) / previous;
  if (Math.abs(shift) < 0.005) return { delta: format.translate('unchanged'), tone: 'flat', direction: 'flat' };
  const sign = shift > 0 ? '+' : '-';
  const up = shift > 0;
  return { delta: `${sign}${format.percent(Math.abs(shift))}`, tone: up !== inverse ? 'up' : 'down', direction: up ? 'up' : 'down' };
};

const build = (list: Definition[], current: AnalyticsTotals, previous: AnalyticsTotals, format: AnalyticsFormat): KpiItem[] =>
  list.map((item) => {
    const now = item.value(current);
    return { key: item.key, label: format.translate(`kpis.${item.key}`), value: item.show(now, format), ...change(now, item.value(previous), format, Boolean(item.inverse)) };
  });

export const useAnalyticsKpis = (current: AnalyticsTotals | undefined, previous: AnalyticsTotals | undefined, format: AnalyticsFormat) => ({
  headline: current && previous ? build(definitions, current, previous, format) : [],
  quality: current && previous ? build(quality, current, previous, format) : [],
});
