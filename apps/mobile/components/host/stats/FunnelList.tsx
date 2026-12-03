import { View } from 'react-native';
import { Text } from '@mungini/ui-native';
import type { BarItem } from '@mungini/analytics/native';
import StatRing from '@/components/host/module/StatRing';

export default function FunnelList({ items }: { items: BarItem[] }) {
  return (
    <View>
      {items.map((item, index) => (
        <View key={item.key} className={`flex-row items-center gap-3 py-2 ${index > 0 ? 'border-t border-border' : ''}`}>
          <StatRing ratio={item.share} size={34} stroke={5} showLabel={false} tone="neutral" />
          <View className="flex-1">
            <Text variant="body">{item.label}</Text>
            {item.hint ? (
              <Text variant="label" color="muted">
                {item.hint}
              </Text>
            ) : null}
          </View>
          <Text variant="bodySemibold">{item.display}</Text>
        </View>
      ))}
    </View>
  );
}
