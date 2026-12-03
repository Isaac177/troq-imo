import { View } from 'react-native';
import { CircleCheck, Lightbulb, Minus, Text, TrendingDown, TrendingUp, TriangleAlert, useNativeTheme } from '@mungini/ui-native';
import type { KpiItem, TipItem } from '@mungini/analytics/native';

const trends = { up: TrendingUp, down: TrendingDown, flat: Minus };

export function QualityRows({ items }: { items: KpiItem[] }) {
  const colors = useNativeTheme();
  const tones = { up: colors.success, down: colors.destructive, flat: colors.mutedForeground };

  return (
    <View>
      {items.map((item, index) => {
        const Icon = trends[item.direction];
        return (
          <View key={item.key} className={`min-h-11 flex-row items-center justify-between gap-3 py-2 ${index > 0 ? 'border-t border-border' : ''}`}>
            <Text variant="body" className="flex-1" numberOfLines={1}>
              {item.label}
            </Text>
            {item.delta ? (
              <View className="flex-row items-center gap-1">
                <Icon size={12} color={tones[item.tone]} />
                <Text variant="label" style={{ color: tones[item.tone] }}>
                  {item.delta}
                </Text>
              </View>
            ) : null}
            <Text variant="bodySemibold">{item.value}</Text>
          </View>
        );
      })}
    </View>
  );
}

export function TipRows({ items, empty }: { items: TipItem[]; empty: string }) {
  const colors = useNativeTheme();
  const styles = { warn: { icon: TriangleAlert, color: colors.toneAttention }, good: { icon: CircleCheck, color: colors.success }, info: { icon: Lightbulb, color: colors.primary } };
  if (items.length === 0) return <Text variant="body" color="muted">{empty}</Text>;

  return (
    <View>
      {items.map((item, index) => {
        const style = styles[item.tone as keyof typeof styles] ?? styles.info;
        const Icon = style.icon;
        return (
          <View key={item.code} className={`flex-row items-start gap-3 py-2.5 ${index > 0 ? 'border-t border-border' : ''}`}>
            <Icon size={16} color={style.color} />
            <Text variant="body" className="flex-1">
              {item.text}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export function PostRows({ items }: { items: { id: string; title: string; views: string; contacts: string }[] }) {
  return (
    <View>
      {items.map((item, index) => (
        <View key={item.id} className={`min-h-11 flex-row items-center gap-3 py-2 ${index > 0 ? 'border-t border-border' : ''}`}>
          <Text variant="label" color="muted" className="w-4">
            {index + 1}
          </Text>
          <Text variant="body" className="flex-1" numberOfLines={1}>
            {item.title}
          </Text>
          <Text variant="label" color="muted">
            {item.views} · {item.contacts}
          </Text>
        </View>
      ))}
    </View>
  );
}
