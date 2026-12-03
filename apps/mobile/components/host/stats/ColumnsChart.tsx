import { View } from 'react-native';
import { Text, useNativeTheme } from '@mungini/ui-native';
import type { ColumnItem } from '@mungini/analytics/native';

type Props = { items: ColumnItem[]; labelEvery?: number };

const height = 72;

export default function ColumnsChart({ items, labelEvery = 1 }: Props) {
  const colors = useNativeTheme();
  const peak = Math.max(1, ...items.map((item) => item.value));

  return (
    <View className="flex-row items-end gap-0.5" style={{ height: height + 18 }}>
      {items.map((item, index) => (
        <View key={item.key} className="flex-1 items-center justify-end gap-1">
          <View style={{ height: Math.max(3, (item.value / peak) * height), width: '70%', borderRadius: 4, backgroundColor: item.active ? colors.primary : colors.muted }} />
          <Text variant="label" color="muted" numberOfLines={1} ellipsizeMode="clip" style={{ fontSize: 9, opacity: index % labelEvery === 0 ? 1 : 0 }}>
            {item.label}
          </Text>
        </View>
      ))}
    </View>
  );
}
