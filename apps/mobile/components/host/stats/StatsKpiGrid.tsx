import { View } from 'react-native';
import { Minus, Text, TrendingDown, TrendingUp, useNativeTheme } from '@mungini/ui-native';
import type { KpiItem } from '@mungini/analytics/native';

const icons = { up: TrendingUp, down: TrendingDown, flat: Minus };

export default function StatsKpiGrid({ items, caption }: { items: KpiItem[]; caption: string }) {
  const colors = useNativeTheme();
  const tones = { up: colors.success, down: colors.destructive, flat: colors.mutedForeground };

  return (
    <View className="gap-2">
      <Text variant="label" color="muted">
        {caption}
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {items.map((item) => {
          const Icon = icons[item.direction];
          return (
            <View key={item.key} className="w-[48.5%] gap-0.5 rounded-2xl bg-card p-3">
              <Text variant="label" color="muted" numberOfLines={1}>
                {item.label}
              </Text>
              <Text variant="title">{item.value}</Text>
              {item.delta ? (
                <View className="flex-row items-center gap-1">
                  <Icon size={12} color={tones[item.tone]} />
                  <Text variant="label" style={{ color: tones[item.tone] }}>
                    {item.delta}
                  </Text>
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}
