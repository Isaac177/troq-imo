import { useNativeTheme } from '@mungini/ui-native';
import type { AnalyticsDay } from '@mungini/analytics/native';

const height = 140;
const pad = 8;

const niceMax = (value: number) => {
  if (value <= 5) return 5;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / magnitude) * magnitude;
};

export const useTrendChart = (series: AnalyticsDay[], width: number) => {
  const colors = useNativeTheme();
  const count = series.length;
  const max = niceMax(Math.max(0, ...series.map((day) => Math.max(day.impressions, day.views))));
  const x = (index: number) => (count <= 1 ? width / 2 : (index / (count - 1)) * width);
  const y = (value: number) => height - pad - (value / max) * (height - pad * 2);
  const line = (pick: (day: AnalyticsDay) => number) => series.map((day, index) => `${index === 0 ? 'M' : 'L'}${x(index).toFixed(1)} ${y(pick(day)).toFixed(1)}`).join(' ');
  const views = line((day) => day.views);

  return {
    height,
    max,
    first: series[0]?.day ?? '',
    last: series[count - 1]?.day ?? '',
    impressionsPath: line((day) => day.impressions),
    viewsPath: views,
    areaPath: count > 0 ? `${views} L${x(count - 1).toFixed(1)} ${height} L${x(0).toFixed(1)} ${height} Z` : '',
    viewsColor: colors.primary,
    impressionsColor: colors.tonePlace,
    grid: colors.border,
  };
};
