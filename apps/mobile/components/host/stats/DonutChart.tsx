import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Text } from '@mungini/ui-native';
import { useDonut } from '@/hooks/host/stats/useDonut';

type Item = { key: string; label: string; value: number; display: string };

const size = 96;
const stroke = 14;

export default function DonutChart({ items }: { items: Item[] }) {
  const donut = useDonut(items, size, stroke);

  return (
    <View className="flex-row items-center gap-4">
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={donut.center} cy={donut.center} r={donut.radius} stroke={donut.track} strokeWidth={stroke} fill="none" />
        {donut.segments.map((segment) => (
          <Circle key={segment.key} cx={donut.center} cy={donut.center} r={donut.radius} stroke={segment.color} strokeWidth={stroke} fill="none" strokeDasharray={segment.dash} strokeDashoffset={segment.offset} />
        ))}
      </Svg>
      <View className="flex-1 gap-1.5">
        {donut.legend.map((entry) => (
          <View key={entry.key} className="flex-row items-center gap-2">
            <View className="size-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
            <Text variant="label" className="flex-1" numberOfLines={1}>
              {entry.label}
            </Text>
            <Text variant="label" color="muted">
              {entry.display}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
