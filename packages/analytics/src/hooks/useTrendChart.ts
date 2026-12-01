import { useState, type PointerEvent } from 'react';
import type { AnalyticsFormat } from './useAnalyticsFormat';
import type { AnalyticsDay } from '../types/analytics';

export const CHART_WIDTH = 640;
export const CHART_HEIGHT = 200;
const PAD = 6;

const niceMax = (value: number) => {
  if (value <= 5) return 5;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / magnitude) * magnitude;
};

export const useTrendChart = (series: AnalyticsDay[], format: AnalyticsFormat) => {
  const [active, setActive] = useState<number | null>(null);
  const count = series.length;
  const max = niceMax(Math.max(0, ...series.map((day) => Math.max(day.impressions, day.views))));
  const x = (index: number) => (count <= 1 ? CHART_WIDTH / 2 : (index / (count - 1)) * CHART_WIDTH);
  const y = (value: number) => CHART_HEIGHT - PAD - (value / max) * (CHART_HEIGHT - PAD * 2);
  const line = (pick: (day: AnalyticsDay) => number) => series.map((day, index) => `${index === 0 ? 'M' : 'L'}${x(index).toFixed(1)} ${y(pick(day)).toFixed(1)}`).join(' ');
  const viewsLine = line((day) => day.views);
  const area = count > 0 ? `${viewsLine} L${x(count - 1).toFixed(1)} ${CHART_HEIGHT} L${x(0).toFixed(1)} ${CHART_HEIGHT} Z` : '';
  const hit = active === null ? null : series[active];

  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (count === 0) return;
    const box = event.currentTarget.getBoundingClientRect();
    const fraction = box.width > 0 ? (event.clientX - box.left) / box.width : 0;
    setActive(Math.min(count - 1, Math.max(0, Math.round(fraction * (count - 1)))));
  };

  return {
    count, max, maxLabel: format.number(max), halfLabel: format.number(max / 2),
    impressionsLine: line((day) => day.impressions), viewsLine, area,
    startLabel: count > 0 ? format.shortDay(series[0]?.day ?? '') : '',
    endLabel: count > 0 ? format.shortDay(series[count - 1]?.day ?? '') : '',
    activeIndex: active,
    activeX: active === null ? 0 : x(active),
    activeViewsY: hit ? y(hit.views) : 0,
    activeImpressionsY: hit ? y(hit.impressions) : 0,
    tooltip: hit ? { day: format.day(hit.day), impressions: format.number(hit.impressions), views: format.number(hit.views), contacts: format.number(hit.contacts), inquiries: format.number(hit.inquiries), left: count <= 1 ? 50 : (active! / (count - 1)) * 100 } : null,
    move,
    leave: () => setActive(null),
  };
};
