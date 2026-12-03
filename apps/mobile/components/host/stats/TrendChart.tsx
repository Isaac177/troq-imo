import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Line, Path, Stop } from 'react-native-svg';
import { Text } from '@mungini/ui-native';
import type { AnalyticsDay } from '@mungini/analytics/native';
import { useChartWidth } from '@/hooks/host/stats/useChartWidth';
import { useTrendChart } from '@/hooks/host/stats/useTrendChart';

type Props = { series: AnalyticsDay[]; first: string; last: string; viewsLabel: string; impressionsLabel: string };

export default function TrendChart({ series, first, last, viewsLabel, impressionsLabel }: Props) {
  const layout = useChartWidth();
  const chart = useTrendChart(series, layout.width);

  return (
    <View className="gap-2">
      <View className="flex-row gap-4">
        <View className="flex-row items-center gap-1.5">
          <View className="size-2 rounded-full" style={{ backgroundColor: chart.viewsColor }} />
          <Text variant="label" color="muted">
            {viewsLabel}
          </Text>
        </View>
        <View className="flex-row items-center gap-1.5">
          <View className="size-2 rounded-full" style={{ backgroundColor: chart.impressionsColor }} />
          <Text variant="label" color="muted">
            {impressionsLabel}
          </Text>
        </View>
      </View>
      <View onLayout={layout.onLayout} style={{ height: chart.height }}>
        {layout.width > 0 ? (
          <Svg width={layout.width} height={chart.height}>
            <Defs>
              <LinearGradient id="views-fill" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={chart.viewsColor} stopOpacity="0.3" />
                <Stop offset="1" stopColor={chart.viewsColor} stopOpacity="0" />
              </LinearGradient>
            </Defs>
            {[0, 0.5, 1].map((fraction) => (
              <Line key={fraction} x1="0" x2={layout.width} y1={8 + fraction * (chart.height - 16)} y2={8 + fraction * (chart.height - 16)} stroke={chart.grid} strokeWidth={1} />
            ))}
            <Path d={chart.areaPath} fill="url(#views-fill)" />
            <Path d={chart.impressionsPath} stroke={chart.impressionsColor} strokeWidth={2} fill="none" strokeLinejoin="round" />
            <Path d={chart.viewsPath} stroke={chart.viewsColor} strokeWidth={2.5} fill="none" strokeLinejoin="round" />
          </Svg>
        ) : null}
      </View>
      <View className="flex-row justify-between">
        <Text variant="label" color="muted">
          {first}
        </Text>
        <Text variant="label" color="muted">
          {last}
        </Text>
      </View>
    </View>
  );
}
