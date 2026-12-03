import { Pressable, View } from 'react-native';
import { haptic } from '../haptics/haptic';
import { Text } from '../text/Text';
import type { SegmentItem } from './SegmentedControl';

type UnderlineTabsProps = {
  items: SegmentItem[];
  value: string;
  onChange: (value: string) => void;
  label: string;
};

export const UnderlineTabs = ({ items, value, onChange, label }: UnderlineTabsProps) => (
  <View accessibilityRole="tablist" accessibilityLabel={label} className="flex-row border-b border-border">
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
          className="flex-1 items-center pb-3 pt-3 duration-200 active:opacity-70"
        >
          <Text variant="bodyMedium" color={active ? 'primary' : 'muted'}>
            {item.label}
          </Text>
          <View className={`absolute -bottom-px h-0.5 w-full rounded-full duration-200 ${active ? 'bg-primary' : 'bg-transparent'}`} />
        </Pressable>
      );
    })}
  </View>
);
