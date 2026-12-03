import { Pressable, View } from 'react-native';
import { haptic, Text } from '@mungini/ui-native';

type Item = { value: string; label: string };

type Props = {
  items: Item[];
  value: string;
  onChange: (value: string) => void;
  label: string;
};

export default function ChoiceChips({ items, value, onChange, label }: Props) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} className="flex-row flex-wrap gap-2">
      {items.map((item) => {
        const active = item.value === value;
        return (
          <Pressable
            key={item.value}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            onPress={() => {
              if (active) return;
              void haptic.toggle();
              onChange(item.value);
            }}
            className={`h-9 items-center justify-center rounded-full px-3.5 duration-200 active:opacity-70 ${active ? 'bg-primary' : 'bg-muted'}`}
          >
            <Text variant="bodyMedium" color={active ? 'onPrimary' : 'default'}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
