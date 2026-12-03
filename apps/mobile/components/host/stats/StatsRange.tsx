import { View } from 'react-native';
import { OptionChip } from '@mungini/ui-native';
import type { AnalyticsRange } from '@mungini/analytics/native';

type Props = { items: { value: AnalyticsRange; label: string }[]; value: AnalyticsRange; onChange: (value: AnalyticsRange) => void };

export default function StatsRange({ items, value, onChange }: Props) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {items.map((item) => (
        <OptionChip key={item.value} label={item.label} selected={item.value === value} onToggle={() => onChange(item.value)} />
      ))}
    </View>
  );
}
