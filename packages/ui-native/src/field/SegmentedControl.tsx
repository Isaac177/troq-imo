import { Pressable, View } from 'react-native';
import { haptic } from '../haptics/haptic';
import { Text } from '../text/Text';

export type SegmentItem = { value: string; label: string };

type SegmentedControlProps = {
  items: SegmentItem[];
  value: string;
  onChange: (value: string) => void;
  label: string;
};

export const SegmentedControl = ({ items, value, onChange, label }: SegmentedControlProps) => (
  <View accessibilityRole="tablist" accessibilityLabel={label} className="h-9 flex-row rounded-full bg-muted p-0.5">
    {items.map((item) => {
      const active = item.value === value;
      return (
        <Pressable
          key={item.value}
          accessibilityRole="tab"
          accessibilityState={{ selected: active }}
          onPress={() => {
            if (active) return;
            void haptic.toggle();
            onChange(item.value);
          }}
          className={`flex-1 items-center justify-center rounded-full duration-200 ${active ? 'bg-card' : ''}`}
        >
          <Text variant="bodyMedium" color={active ? 'default' : 'muted'}>
            {item.label}
          </Text>
        </Pressable>
      );
    })}
  </View>
);
